import { useRef } from "react";
import { LogoMark } from "./Logo";
import { usePrefersReducedMotion, useScroll } from "../hooks/motion";

const SPECS = [
  "Tailored to your floor plan",
  "Custom sensor & relay mapping",
  "Local-first autonomy",
  "36 adaptable reports",
];

export function Hero({ onDemo }: { onDemo: () => void }) {
  const media = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  useScroll((y) => {
    if (!media.current || reduced) return;
    const p = Math.min(1, y / Math.max(1, window.innerHeight));
    media.current.style.transform = `translate3d(0, ${(p * 8).toFixed(2)}%, 0) scale(${(1.04 + p * 0.08).toFixed(4)})`;
    media.current.style.opacity = String(1 - p * 0.55);
  });

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__media" ref={media}>
        <video
          className="hero__video"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/video/hero-growhouse-poster.jpg"
          aria-hidden="true"
        >
          <source src="/video/hero-growhouse-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
          <source src="/video/hero-growhouse.webm" type="video/webm" />
          <source src="/video/hero-growhouse.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <LogoMark size={520} tone="light" className="hero__watermark" />

      <div className="hero__content container">
        <p className="eyebrow hero__eyebrow">
          <LogoMark size={18} draw />
          Custom grow-space IoT engineering
        </p>
        <h1 className="hero__title" id="hero-title">
          <span className="kin"><span>Command</span></span>{" "}
          <span className="kin"><span>every cycle.</span></span>
        </h1>
        <p className="hero__sub">
          One local-first IoT platform, custom-engineered around your grow space — precision climate, drag-native
          scheduling, audit-ready reporting, and live vision.
        </p>
        <div className="hero__ctas">
          <a className="btn btn--primary" href="#platform">
            Explore Platform
          </a>
          <button className="btn btn--ghost" onClick={onDemo}>
            Scope a Custom Build
          </button>
        </div>
      </div>

      <div className="hero__specbar container" aria-label="Platform highlights">
        <ul className="glass-pill specbar">
          {SPECS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
