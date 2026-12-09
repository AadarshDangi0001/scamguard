import { Link } from 'react-router-dom';
import { ArrowRight, ScanFace, FileSearch, Activity, MessageSquareText, ScanSearch, Link2 } from 'lucide-react';
import HeroVisual from '../components/HeroVisual';

const CHECKS = [
  { icon: ScanFace, title: 'Photo forensics', text: 'Gemini looks for the tells of AI faces and stolen model photos: mismatched earrings, melted hair, warped backgrounds.' },
  { icon: FileSearch, title: 'Metadata trail', text: 'Reads hidden EXIF, XMP and C2PA data for camera details or the signatures that AI image tools leave behind.' },
  { icon: Activity, title: 'Account behaviour', text: 'Follower ratios, post count, account age and username patterns scored by transparent rules you can explain.' },
  { icon: MessageSquareText, title: 'Scam language', text: 'Bios, captions and DMs checked for investment bait, urgency, fake giveaways and requests to move to WhatsApp.' },
];

const PATTERNS = [
  ['Romance', 'Attractive stranger, quick affection, then an emergency that needs money.'],
  ['Crypto & trading', 'A "mentor" showing screenshots of profits and promising fixed weekly returns.'],
  ['Impersonation', 'Copies of celebrities, brands or your friends, often with "official" in the name.'],
  ['Task & job offers', 'Paid to like videos, then asked to deposit money to unlock earnings.'],
  ['Giveaways', '"You won!" messages that ask for a fee, card details or a login.'],
  ['Fake support', 'Accounts posing as bank or platform help that ask for OTPs and passwords.'],
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="eyebrow eyebrow--line">Fake profile detector</span>
            <h1>
              Is that profile <em>real</em>, or just a very good mask?
            </h1>
            <p className="lead">
              Upload a profile photo and ScamGuard AI estimates how likely the account is fake. It checks the image,
              the file behind it, the account numbers and the words in the bio.
            </p>
            <div className="hero__cta">
              <Link to="/scan" className="btn btn--dark btn--lg">
                Scan a profile <ArrowRight size={18} />
              </Link>
              <Link to="/message" className="btn btn--ghost btn--lg">
                Check a message
              </Link>
            </div>
            <ul className="hero__ticks">
              <li>No sign-up</li>
              <li>Images are not stored</li>
              <li>Report you can download</li>
            </ul>
          </div>
          <HeroVisual />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__head">
            <span className="eyebrow">Four independent checks</span>
            <h2>One score built from evidence you can see.</h2>
          </div>
          <div className="checks">
            {CHECKS.map(({ icon: Icon, title, text }, i) => (
              <article key={title} className="check-card">
                <span className="mono check-card__n">0{i + 1}</span>
                <Icon size={22} strokeWidth={1.6} />
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--ink">
        <div className="container steps">
          <div className="section__head">
            <span className="eyebrow">How it works</span>
            <h2>From photo to verdict in under a minute.</h2>
          </div>
          <ol className="steps__list">
            <li>
              <span className="mono">01</span>
              <h3>Add the profile</h3>
              <p>Upload the photo, paste a screenshot, or fetch a public profile link.</p>
            </li>
            <li>
              <span className="mono">02</span>
              <h3>Add what you know</h3>
              <p>Followers, bio, the message they sent. Every detail sharpens the score.</p>
            </li>
            <li>
              <span className="mono">03</span>
              <h3>Get the risk score</h3>
              <p>See each red flag explained, then reverse search the photo on Google Lens in one click.</p>
            </li>
          </ol>
          <div className="steps__extras">
            <div>
              <ScanSearch size={18} /> One-click Google Lens search
            </div>
            <div>
              <Link2 size={18} /> Fetch details from a profile link
            </div>
            <div>
              <MessageSquareText size={18} /> Scam message checker
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__head section__head--split">
            <div>
              <span className="eyebrow">Know the patterns</span>
              <h2>Six scams that start with a fake profile.</h2>
            </div>
            <Link to="/guide" className="link-arrow">
              Read the safety guide <ArrowRight size={16} />
            </Link>
          </div>
          <div className="patterns">
            {PATTERNS.map(([t, d]) => (
              <div key={t} className="pattern">
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <h2>
              Got a friend request that feels <em>off</em>?
            </h2>
            <Link to="/scan" className="btn btn--paper btn--lg">
              Check it now <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
