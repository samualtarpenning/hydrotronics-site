import { useEffect, useState } from "react";
import { LogoLockup } from "./Logo";
import { useScroll } from "../hooks/motion";

const LINKS = [
  ["Platform", "#platform"],
  ["Screens", "#gallery"],
  ["Scheduling", "#scheduling"],
  ["Reports", "#reports"],
  ["Architecture", "#architecture"],
  ["Custom Builds", "#custom"],
] as const;

export function Nav({ onDemo }: { onDemo: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useScroll((y) => setScrolled(y > 24));

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`nav${scrolled || open ? " nav--glass" : ""}`}>
      <div className="nav__bar">
        <a className="nav__brand" href="#top" aria-label="Hydrotronics home">
          <LogoLockup height={26} />
        </a>
        <nav className="nav__links" aria-label="Primary">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        <div className="nav__actions">
          <button className="btn btn--primary btn--sm" onClick={onDemo}>
            Scope a Build
          </button>
          <button
            className={`nav__burger${open ? " is-open" : ""}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
      <div id="mobile-menu" className={`nav__drawer${open ? " is-open" : ""}`} hidden={!open}>
        {LINKS.map(([label, href]) => (
          <a key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </a>
        ))}
        <button
          className="btn btn--primary"
          onClick={() => {
            setOpen(false);
            onDemo();
          }}
        >
          Scope a Build
        </button>
      </div>
    </header>
  );
}
