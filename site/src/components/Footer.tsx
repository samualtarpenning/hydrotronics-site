import { LogoLockup } from "./Logo";

export function Footer({ onDemo }: { onDemo: () => void }) {
  return (
    <footer className="footer">
      <div className="container footer__cta" data-reveal>
        <h2>Built around your facility.</h2>
        <button className="btn btn--primary" onClick={onDemo}>
          Scope a Build
        </button>
      </div>
      <div className="container footer__grid">
        <div className="footer__brand">
          <LogoLockup height={26} />
          <a href="https://hydrotronicspro.com" className="footer__domain">
            hydrotronicspro.com
          </a>
        </div>
        <nav aria-label="Platform">
          <h3>Platform</h3>
          <a href="#platform">Overview</a>
          <a href="#scheduling">Scheduling</a>
          <a href="#reports">Reports</a>
        </nav>
        <nav aria-label="Technology">
          <h3>Technology</h3>
          <a href="#architecture">Architecture</a>
          <a href="#specs">Specifications</a>
          <a href="#custom">Custom Builds</a>
        </nav>
        <nav aria-label="Contact">
          <h3>Contact</h3>
          <button className="linklike" onClick={onDemo}>
            Scope a Build
          </button>
        </nav>
      </div>
      <div className="container footer__legal">
        <span>© 2026 Hydrotronics</span>
        <span>Product screens show sample data.</span>
      </div>
    </footer>
  );
}
