import { Link } from 'react-router-dom';
import { ArrowUpRight, Phone } from 'lucide-react';
import { REPORT_LINKS } from '../lib/search';

const PROFILE_SIGNS = [
  'Very new account, or an old account that suddenly changed name and photo',
  'Follows thousands of people but very few follow back',
  'Only a handful of posts, all uploaded on the same day',
  'Photos look like a model shoot, or the same face appears under other names',
  'Bio talks about trading profits, crypto, "financial freedom" or asks you to DM',
  'Pushes you to WhatsApp or Telegram quickly',
  'Refuses video calls, always has an excuse',
];

const AI_TELLS = [
  ['Ears & jewellery', 'Earrings that do not match, ears of different shapes.'],
  ['Hair', 'Strands that melt into the background or the skin.'],
  ['Background', 'Blurry shapes that look like objects but are not anything real.'],
  ['Teeth & eyes', 'Too many teeth, uneven pupils, reflections that differ between eyes.'],
  ['Text & logos', 'Letters on clothes or signs that are garbled.'],
  ['Skin', 'Plastic-smooth skin with no pores and perfect, even lighting.'],
];

export default function Guide() {
  return (
    <div className="page">
      <div className="container container--narrow">
        <header className="page__head">
          <span className="eyebrow eyebrow--line">Safety guide</span>
          <h1>
            How to spot a fake profile <em>yourself</em>.
          </h1>
          <p className="lead">ScamGuard AI helps, but your own checks matter most. Here is what to look for and what to do.</p>
        </header>

        <section className="guide-block">
          <h2>Signs of a fake profile</h2>
          <ol className="numbered">
            {PROFILE_SIGNS.map((s, i) => (
              <li key={s}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                {s}
              </li>
            ))}
          </ol>
        </section>

        <section className="guide-block">
          <h2>How to tell an AI-generated face</h2>
          <div className="tells">
            {AI_TELLS.map(([t, d]) => (
              <div key={t}>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
          <p className="muted">
            Newer AI images can be very clean, so no single tell is proof. Always combine it with a reverse image search
            and the account's behaviour.
          </p>
        </section>

        <section className="guide-block guide-block--help">
          <h2>If you have already lost money</h2>
          <p>Act within the first hours. Banks can sometimes freeze the money if it is reported quickly.</p>
          <div className="help-cards">
            <a href="tel:1930" className="help-card">
              <Phone size={20} />
              <strong>Call 1930</strong>
              <span>National Cyber Crime Helpline (India)</span>
            </a>
            <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="help-card">
              <ArrowUpRight size={20} />
              <strong>cybercrime.gov.in</strong>
              <span>File an online complaint</span>
            </a>
          </div>
        </section>

        <section className="guide-block">
          <h2>Report the profile</h2>
          <div className="report-links">
            {Object.entries(REPORT_LINKS)
              .filter(([n]) => n !== 'Threads')
              .map(([name, href]) => (
                <a key={name} href={href} target="_blank" rel="noreferrer" className="link-row">
                  {name} help centre <ArrowUpRight size={14} />
                </a>
              ))}
          </div>
        </section>

        <section className="guide-block">
          <h2>How ScamGuard AI scores a profile</h2>
          <div className="method">
            <div>
              <span className="mono">70%</span>
              <p>
                <strong>Gemini assessment</strong> of the photo, bio, caption and your notes.
              </p>
            </div>
            <div>
              <span className="mono">30%</span>
              <p>
                <strong>Rule check</strong> of followers, following, posts, account age and username.
              </p>
            </div>
            <div>
              <span className="mono">≥80%</span>
              <p>
                <strong>Metadata override:</strong> if the file carries AI generator or C2PA markers, the score never goes
                below 80.
              </p>
            </div>
          </div>
          <p className="muted">
            Limits: social apps strip metadata on upload, so a missing trail proves nothing. AI image detection is a
            probability, not proof. Treat the score as a reason to verify, not a final verdict.
          </p>
          <Link to="/scan" className="btn btn--dark">
            Scan a profile
          </Link>
        </section>
      </div>
    </div>
  );
}
