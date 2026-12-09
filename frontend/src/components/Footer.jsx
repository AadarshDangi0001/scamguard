import { Logo } from './Navbar';

export default function Footer() {
  return (
    <footer className="footer no-print">
      <div className="container footer__inner">
        <div>
          <Logo />
          <p className="footer__note">
            ScamGuard AI gives a risk estimate, not a final judgement. Always verify through a video call or a trusted
            contact before sharing money or personal details.
          </p>
        </div>
        <div className="footer__help">
          <span className="eyebrow">Been scammed in India?</span>
          <p>
            Call <strong>1930</strong> or report at{' '}
            <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">
              cybercrime.gov.in
            </a>
          </p>
        </div>
      </div>
      <div className="container footer__base">
        <span>© {new Date().getFullYear()} ScamGuard AI · Major Project</span>
        <span>Powered by Google Gemini</span>
      </div>
    </footer>
  );
}
