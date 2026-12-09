import { useState } from 'react';
import { TriangleAlert, CircleCheck, Download, Copy, Check, Flag, ArrowUpRight } from 'lucide-react';
import { bandOf, CATEGORY_LABEL, formatDate } from '../lib/format';
import { REPORT_LINKS } from '../lib/search';
import RiskGauge from './RiskGauge';

export function ResultHeader({ result, title }) {
  return (
    <div className={`result__top band-${result.band}`}>
      <RiskGauge score={result.score} band={result.band} />
      <div className="result__verdict">
        <span className="eyebrow">{title}</span>
        <h2>{result.verdict}</h2>
        <div className="chips">
          {result.scamCategory && result.scamCategory !== 'none' && <span className="chip chip--signal">{CATEGORY_LABEL[result.scamCategory]}</span>}
          {result.confidence != null && <span className="chip">AI confidence {result.confidence}%</span>}
          <span className="chip chip--ghost">{formatDate(result.createdAt)}</span>
        </div>
        <p className="result__summary">{result.summary}</p>
      </div>
    </div>
  );
}

export function Breakdown({ items }) {
  return (
    <section className="panel">
      <div className="panel__head">
        <span className="eyebrow">Score breakdown</span>
      </div>
      <ul className="bars">
        {items.map((b) => (
          <li key={b.key} className={`band-${bandOf(b.value)}`}>
            <div className="bars__label">
              <span>{b.label}</span>
              <span className="mono">{b.value == null ? 'Not provided' : `${b.value}%`}</span>
            </div>
            <div className="bars__track">
              <span style={{ width: `${b.value ?? 0}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function FlagList({ redFlags = [], greenFlags = [] }) {
  if (!redFlags.length && !greenFlags.length) return null;
  const order = { high: 0, medium: 1, low: 2 };
  return (
    <section className="panel">
      <div className="panel__head">
        <span className="eyebrow">What we found</span>
      </div>
      <ul className="flags">
        {[...redFlags]
          .sort((a, b) => order[a.severity] - order[b.severity])
          .map((f, i) => (
            <li key={`r${i}`} className={`flag flag--${f.severity}`}>
              <TriangleAlert size={17} />
              <div>
                <strong>
                  {f.title} <span className="sev">{f.severity}</span>
                </strong>
                <p>{f.detail}</p>
              </div>
            </li>
          ))}
        {greenFlags.map((g, i) => (
          <li key={`g${i}`} className="flag flag--good">
            <CircleCheck size={17} />
            <div>
              <p>{g}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Recommendations({ items }) {
  if (!items?.length) return null;
  return (
    <section className="panel panel--ink">
      <div className="panel__head">
        <span className="eyebrow">What you should do</span>
      </div>
      <ol className="recs">
        {items.map((r, i) => (
          <li key={i}>
            <span className="mono">{String(i + 1).padStart(2, '0')}</span>
            <p>{r}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ResultActions({ result, platform, summaryText }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const report = REPORT_LINKS[platform];
  return (
    <div className="actions no-print">
      <button className="btn btn--ghost" onClick={() => window.print()}>
        <Download size={16} /> Download report
      </button>
      <button className="btn btn--ghost" onClick={copy}>
        {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy summary'}
      </button>
      {report && result.score > 60 && (
        <a className="btn btn--signal" href={report} target="_blank" rel="noreferrer">
          <Flag size={16} /> Report on {platform} <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  );
}
