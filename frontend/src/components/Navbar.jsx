import { useEffect, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { getHealth } from '../lib/api';

const LINKS = [
  { to: '/scan', label: 'Profile scan' },
  { to: '/message', label: 'Message check' },
  { to: '/history', label: 'History' },
  { to: '/guide', label: 'Safety guide' },
];

export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="ScamGuard AI home">
      <svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill="currentColor" />
        <path d="M32 12 48 18v12c0 11-7 19-16 22-9-3-16-11-16-22V18z" fill="none" stroke="var(--paper)" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="32" cy="31" r="5" fill="var(--signal)" />
      </svg>
      <span>
        ScamGuard <em>AI</em>
      </span>
    </Link>
  );
}

export default function Navbar() {
  const [status, setStatus] = useState('checking');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    getHealth()
      .then((h) => setStatus(h.gemini?.configured ? 'online' : 'nokey'))
      .catch(() => setStatus('offline'));
  }, []);

  const statusText = { checking: 'Connecting', online: 'Engine online', nokey: 'Gemini key missing', offline: 'API offline' }[status];

  return (
    <header className="nav no-print">
      <div className="container nav__inner">
        <Logo />
        <nav className={`nav__links ${open ? 'is-open' : ''}`} onClick={() => setOpen(false)}>
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav__right">
          <span className={`status status--${status}`} title={statusText}>
            <i />
            <span>{statusText}</span>
          </span>
          <button className="nav__burger" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
