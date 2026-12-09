import { useEffect, useState } from 'react';
import { BAND_LABEL } from '../lib/format';

const ARC = Math.PI * 80;

export default function RiskGauge({ score, band }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let raf;
    let start;
    const step = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / 1100);
      setShown(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  return (
    <div className={`gauge band-${band}`}>
      <svg viewBox="0 0 200 112" aria-hidden="true">
        {Array.from({ length: 21 }, (_, i) => {
          const a = Math.PI - (i / 20) * Math.PI;
          const r1 = 94;
          const r2 = i % 5 === 0 ? 86 : 90;
          return (
            <line key={i} x1={100 + r1 * Math.cos(a)} y1={102 - r1 * Math.sin(a)} x2={100 + r2 * Math.cos(a)} y2={102 - r2 * Math.sin(a)} className="gauge__tick" />
          );
        })}
        <path d="M20 102 A80 80 0 0 1 180 102" className="gauge__track" />
        <path
          d="M20 102 A80 80 0 0 1 180 102"
          className="gauge__value"
          style={{ strokeDasharray: ARC, strokeDashoffset: ARC * (1 - shown / 100) }}
        />
      </svg>
      <div className="gauge__readout" role="img" aria-label={`Risk ${score} percent`}>
        <span className="gauge__num">
          {shown}
          <small>%</small>
        </span>
        <span className="gauge__label">{BAND_LABEL[band]}</span>
      </div>
    </div>
  );
}
