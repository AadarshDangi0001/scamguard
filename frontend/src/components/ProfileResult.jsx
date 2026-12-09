import { ScanFace, FileSearch, Activity } from 'lucide-react';
import { ResultHeader, Breakdown, FlagList, Recommendations, ResultActions } from './ResultParts';
import ReverseSearch from './ReverseSearch';
import { CATEGORY_LABEL } from '../lib/format';

function summaryText(r) {
  return [
    `ScamGuard AI report - ${r.input?.username ? '@' + r.input.username.replace(/^@/, '') : 'profile'}`,
    `Risk: ${r.score}% (${r.verdict})`,
    r.scamCategory !== 'none' && `Pattern: ${CATEGORY_LABEL[r.scamCategory]}`,
    `Summary: ${r.summary}`,
    r.redFlags?.length && `Red flags:\n${r.redFlags.map((f) => `- ${f.title}: ${f.detail}`).join('\n')}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export default function ProfileResult({ result, file, imageUrl, preview }) {
  const { image, metadata, heuristics, input } = result;
  return (
    <div className="result" id="report">
      <div className="print-only print-head">ScamGuard AI · Profile risk report</div>
      <ResultHeader result={result} title={input?.username ? `@${input.username.replace(/^@/, '')}` : 'Profile scan'} />
      <ResultActions result={result} platform={input?.platform} summaryText={summaryText(result)} />

      <Breakdown items={result.breakdown} />

      {image && (
        <section className="panel">
          <div className="panel__head panel__head--row">
            <ScanFace size={18} />
            <div>
              <span className="eyebrow">Photo analysis</span>
              <h3 className="cap">{String(image.type || "Image").replace(/_/g, " ")}</h3>
            </div>
          </div>
          <div className="photo-analysis">
            {preview && <img src={preview} alt="Analysed profile" />}
            <div>
              <div className="meters">
                <div>
                  <span>AI-generated</span>
                  <strong className="mono">{image.aiLikelihood ?? '-'}%</strong>
                </div>
                <div>
                  <span>Stock / stolen</span>
                  <strong className="mono">{image.stolenLikelihood ?? '-'}%</strong>
                </div>
              </div>
              {image.findings?.length > 0 && (
                <ul className="bullets">
                  {image.findings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      <FlagList redFlags={result.redFlags} greenFlags={result.greenFlags} />

      {heuristics?.signals?.length > 0 && (
        <section className="panel">
          <div className="panel__head panel__head--row">
            <Activity size={18} />
            <div>
              <span className="eyebrow">Account signals</span>
              <h3>Rule check · {heuristics.score}/100</h3>
            </div>
          </div>
          <ul className="signals">
            {heuristics.signals.map((s, i) => (
              <li key={i}>
                <span className={`mono impact ${s.impact > 0 ? 'up' : 'down'}`}>
                  {s.impact > 0 ? '+' : ''}
                  {s.impact}
                </span>
                <div>
                  <strong>{s.label}</strong>
                  <p>{s.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {metadata && (
        <section className="panel">
          <div className="panel__head panel__head--row">
            <FileSearch size={18} />
            <div>
              <span className="eyebrow">File metadata</span>
              <h3>{metadata.aiMarkers.length ? 'AI markers detected' : metadata.camera ? 'Camera data found' : 'Nothing conclusive'}</h3>
            </div>
          </div>
          <p className="muted">{metadata.verdict}</p>
          <dl className="kv">
            <div>
              <dt>Camera</dt>
              <dd>{metadata.camera || '-'}</dd>
            </div>
            <div>
              <dt>Software</dt>
              <dd>{metadata.software || '-'}</dd>
            </div>
            <div>
              <dt>Captured</dt>
              <dd>{metadata.capturedAt ? new Date(metadata.capturedAt).toLocaleDateString() : '-'}</dd>
            </div>
            <div>
              <dt>Location data</dt>
              <dd>{metadata.hasGps ? 'Present' : 'None'}</dd>
            </div>
          </dl>
          {metadata.aiMarkers.length > 0 && (
            <ul className="bullets bullets--signal">
              {metadata.aiMarkers.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
          {metadata.compressed && <p className="hint hint--warn">The image was compressed before upload, so original metadata may be missing.</p>}
        </section>
      )}

      <Recommendations items={result.recommendations} />

      <div className="no-print">
        <ReverseSearch file={file} imageUrl={imageUrl} username={input?.username} displayName={input?.displayName} />
      </div>
    </div>
  );
}
