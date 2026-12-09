import { useRef, useState } from 'react';
import { ArrowRight, MessageSquareText } from 'lucide-react';
import LoadingSteps from '../components/LoadingSteps';
import MessageResult from '../components/MessageResult';
import { analyzeMessage } from '../lib/api';
import { saveToHistory } from '../lib/history';

const EXAMPLES = [
  {
    label: 'Task job offer',
    platform: 'WhatsApp',
    text: 'Hello! I am Priya from HR team. We are hiring part time, earn Rs 3000-8000 daily just by liking YouTube videos. No experience needed. Reply YES to start and our mentor will add you to the Telegram group: t.me/earn_daily_task',
  },
  {
    label: 'Fake KYC alert',
    platform: 'SMS',
    text: 'Dear customer your bank account will be BLOCKED today due to pending KYC. Update immediately at http://kyc-update-secure.xyz/login to avoid suspension.',
  },
  {
    label: 'Normal message',
    platform: 'Instagram',
    text: 'Hey! Loved your photos from the trek last weekend. Which route did you take? Planning to go next month with friends.',
  },
];

const STEPS = ['Checking links', 'Looking for manipulation tactics', 'Writing your report'];

export default function Message() {
  const [text, setText] = useState('');
  const [platform, setPlatform] = useState('');
  const [sender, setSender] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const resultRef = useRef(null);
  const showResultArea = () =>
    requestAnimationFrame(() =>
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    showResultArea();
    try {
      const res = await analyzeMessage({ text, platform, sender });
      setResult(res);
      saveToHistory({
        type: 'message',
        createdAt: res.createdAt,
        score: res.score,
        band: res.band,
        verdict: res.verdict,
        title: sender || text.slice(0, 48) + (text.length > 48 ? '…' : ''),
        result: res,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="container">
        <header className="page__head no-print">
          <span className="eyebrow eyebrow--line">Message check</span>
          <h1>
            Got a DM that sounds <em>too good</em>?
          </h1>
        </header>

        <div className="workspace">
          <form className="workspace__form no-print" onSubmit={submit}>
            <label className="field">
              <span>The message</span>
              <textarea rows={9} placeholder="Paste the full message, including any links" value={text} onChange={(e) => setText(e.target.value)} maxLength={5000} />
              <small className="counter mono">{text.length}/5000</small>
            </label>
            <div className="grid-2">
              <label className="field">
                <span>Received on</span>
                <select value={platform} onChange={(e) => setPlatform(e.target.value)}>
                  <option value="">Select</option>
                  {['Instagram', 'Facebook', 'WhatsApp', 'Telegram', 'SMS', 'Email', 'LinkedIn', 'X (Twitter)', 'Other'].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Sender (optional)</span>
                <input placeholder="Name or number" value={sender} onChange={(e) => setSender(e.target.value)} />
              </label>
            </div>

            <div className="examples">
              <span className="eyebrow">Try an example</span>
              <div className="chips">
                {EXAMPLES.map((ex) => (
                  <button
                    type="button"
                    key={ex.label}
                    className="chip chip--btn"
                    onClick={() => {
                      setText(ex.text);
                      setPlatform(ex.platform);
                    }}
                  >
                    {ex.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <div className="alert">{error}</div>}
            <button className="btn btn--dark btn--lg btn--block" disabled={text.trim().length < 5 || loading}>
              {loading ? 'Checking…' : 'Check message'} {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="workspace__result" ref={resultRef}>
            {loading ? (
              <LoadingSteps steps={STEPS} />
            ) : result ? (
              <MessageResult result={result} />
            ) : (
              <div className="empty">
                <div className="empty__art">
                  <MessageSquareText size={30} strokeWidth={1.4} />
                </div>
                <h3>Paste a message to check it</h3>
                <p>Works for DMs, WhatsApp forwards, SMS and emails. Links inside are checked too.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
