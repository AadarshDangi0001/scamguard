import { useState } from 'react';
import { Link2, Copy, Check } from 'lucide-react';
import { ResultHeader, FlagList, Recommendations, ResultActions } from './ResultParts';
import { CATEGORY_LABEL } from '../lib/format';

export default function MessageResult({ result }) {
  const [copied, setCopied] = useState(false);
  const text = [
    `ScamGuard AI message check`,
    `Risk: ${result.score}% (${result.verdict})`,
    result.scamCategory !== 'none' && `Pattern: ${CATEGORY_LABEL[result.scamCategory]}`,
    `Summary: ${result.summary}`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="result" id="report">
      <div className="print-only print-head">ScamGuard AI · Message risk report</div>
      <ResultHeader result={result} title={result.input?.sender || 'Message check'} />
      <ResultActions result={result} platform={result.input?.platform} summaryText={text} />

      {result.tactics?.length > 0 && (
        <section className="panel">
          <div className="panel__head">
            <span className="eyebrow">Manipulation tactics</span>
          </div>
          <div className="chips chips--lg">
            {result.tactics.map((t) => (
              <span key={t} className="chip chip--signal">
                {t}
              </span>
            ))}
          </div>
        </section>
      )}

      <FlagList redFlags={result.redFlags} />

      {result.links?.length > 0 && (
        <section className="panel">
          <div className="panel__head">
            <span className="eyebrow">Links in the message</span>
          </div>
          <ul className="linkcheck">
            {result.links.map((l) => (
              <li key={l.url} className={l.flags.length ? 'is-bad' : ''}>
                <Link2 size={15} />
                <div>
                  <code>{l.url}</code>
                  {l.flags.length ? (
                    <ul>
                      {l.flags.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="muted">No obvious problems found by the link check. Still open it only if you trust the sender.</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {result.suggestedReply ? (
        <section className="panel">
          <div className="panel__head panel__head--between">
            <span className="eyebrow">Safe reply you can send</span>
            <button
              className="icon-btn no-print"
              onClick={async () => {
                await navigator.clipboard.writeText(result.suggestedReply);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              aria-label="Copy reply"
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </button>
          </div>
          <blockquote className="reply">{result.suggestedReply}</blockquote>
        </section>
      ) : (
        <section className="panel panel--signal">
          <strong>Best reply: no reply.</strong> Block the sender and report the conversation.
        </section>
      )}

      <Recommendations items={result.recommendations} />
    </div>
  );
}
