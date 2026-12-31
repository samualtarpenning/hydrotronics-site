import { LogoMark } from "./Logo";
import { GrowSpaceShowcase } from "./GrowSpaceShowcase";

const SPECS = [
  "Tailored to your floor plan",
  "Custom sensor & relay mapping",
  "Local-first autonomy",
  "36 adaptable reports",
];

export function Hero({ onDemo }: { onDemo: () => void }) {
  return (
    <section className="hero" id="growspace" aria-labelledby="hero-title">
      <span id="top" className="hero__anchor" />
      <div className="hero__stage">
        <GrowSpaceShowcase />
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <LogoMark size={520} tone="light" className="hero__watermark" />

      <div className="hero__content">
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
        <div className="hero__specbar" aria-label="Platform highlights">
          <ul className="glass-pill specbar">
            {SPECS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
