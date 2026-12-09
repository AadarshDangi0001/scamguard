// Illustrated "case file" of a suspicious profile, drawn in SVG/CSS so it stays crisp and on-brand.
export default function HeroVisual() {
  return (
    <div className="casefile" aria-hidden="true">
      <div className="casefile__sheet casefile__sheet--back" />
      <div className="casefile__sheet">
        <div className="casefile__bar">
          <span className="mono">CASE SG-0412</span>
          <span className="mono">INSTAGRAM</span>
        </div>

        <div className="casefile__body">
          <div className="portrait">
            <svg viewBox="0 0 200 240">
              <defs>
                <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#D9CDB6" />
                  <stop offset="1" stopColor="#B8A88C" />
                </linearGradient>
                <filter id="grain">
                  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
                  <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.25 0" />
                  <feComposite in2="SourceGraphic" operator="in" />
                </filter>
              </defs>
              <rect width="200" height="240" fill="url(#bg)" />
              <path d="M18 240c6-46 40-66 82-66s76 20 82 66z" fill="#2B3A33" />
              <path d="M86 150h28v30c-8 6-20 6-28 0z" fill="#C99A7A" />
              <ellipse cx="100" cy="110" rx="40" ry="48" fill="#D8AC8A" />
              <path d="M58 104c-2-38 22-58 46-58 28 0 44 22 40 54-8-16-22-24-44-24-18 0-32 10-42 28z" fill="#1E1A17" />
              <path d="M140 100c6 18 4 52-6 66" stroke="#1E1A17" strokeWidth="9" fill="none" strokeLinecap="round" />
              <circle cx="61" cy="122" r="3.5" fill="#E9C46A" />
              <rect x="136" y="118" width="6" height="9" rx="1.5" fill="#BFC6CC" />
              <path d="M86 132q14 9 28 0" stroke="#8E4E3E" strokeWidth="3" fill="none" strokeLinecap="round" />
              <ellipse cx="84" cy="108" rx="4" ry="3" fill="#1E1A17" />
              <ellipse cx="116" cy="108" rx="4" ry="3" fill="#1E1A17" />
              <path d="M150 30c14 10 22 30 18 46" stroke="#CDBFA5" strokeWidth="14" fill="none" opacity=".7" strokeLinecap="round" />
              <rect width="200" height="240" filter="url(#grain)" />
            </svg>
            <span className="portrait__scan" />
            <span className="ring ring--ear" />
            <span className="ring ring--bg" />
          </div>

          <div className="casefile__info">
            <div className="casefile__name">
              <strong>Ananya Kapoor</strong>
              <span className="mono">@ananya.k_48219</span>
            </div>
            <dl>
              <div>
                <dt>Followers</dt>
                <dd className="mono">96</dd>
              </div>
              <div>
                <dt>Following</dt>
                <dd className="mono">4,812</dd>
              </div>
              <div>
                <dt>Posts</dt>
                <dd className="mono">2</dd>
              </div>
            </dl>
            <p className="casefile__bio">
              Forex mentor. <mark>DM for 3x weekly returns</mark> · wa.me/91xxxx
            </p>
          </div>
        </div>

        <ul className="notes">
          <li style={{ '--d': '0.2s' }}>
            <span className="mono">01</span> Earrings don't match
          </li>
          <li style={{ '--d': '0.5s' }}>
            <span className="mono">02</span> Background smeared
          </li>
          <li style={{ '--d': '0.8s' }}>
            <span className="mono">03</span> Follows 50× more than followers
          </li>
        </ul>

        <div className="stamp">
          <span className="mono">RISK</span>
          <strong>84%</strong>
          <span>Likely fake</span>
        </div>
      </div>
    </div>
  );
}
