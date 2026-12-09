import { useEffect, useState } from 'react';
import { Check, LoaderCircle } from 'lucide-react';

export default function LoadingSteps({ steps, preview }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, steps.length - 1)), 1600);
    return () => clearInterval(t);
  }, [steps.length]);

  return (
    <div className="loading">
      {preview && (
        <div className="scanframe">
          <img src={preview} alt="" />
          <span className="scanframe__line" />
          <span className="scanframe__corner tl" />
          <span className="scanframe__corner tr" />
          <span className="scanframe__corner bl" />
          <span className="scanframe__corner br" />
        </div>
      )}
      <ol className="loading__steps">
        {steps.map((s, n) => (
          <li key={s} className={n < i ? 'done' : n === i ? 'active' : ''}>
            {n < i ? <Check size={15} /> : n === i ? <LoaderCircle size={15} className="spin" /> : <span className="dot" />}
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}
