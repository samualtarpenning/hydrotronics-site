import { useEffect, useRef, useState } from "react";
import type { GrowMode, GrowSpaceViewer, GrowViewerState } from "../growspace/viewer.js";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const I = {
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  reset: "M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5",
};

const MODES: { id: GrowMode; label: string; note: string }[] = [
  { id: "all", label: "All Systems", note: "Live nutrient flow, airflow, grow lighting & local sensor loop" },
  { id: "local", label: "Local Data", note: "Every sensor reading & control command stays on site — zero cloud required" },
  { id: "water", label: "Water & pH", note: "Continuous NFT nutrient circulation, reservoir dosing & pH / EC tracking" },
  { id: "climate", label: "Climate & Air", note: "Canopy airflow ribbons, circulation fans & exhaust ducting" },
  { id: "night", label: "Night Cycle", note: "Automated dark photoperiod with continuous local climate monitoring" },
];

function canCreateWebGL2() {
  if (typeof WebGL2RenderingContext === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const PILLARS = [
  { n: "01", title: "100% Local On-Site Loop", body: "Sensor readings stream straight to your local facility node and loop control commands right back to lights, pumps, and fans — even if the internet goes out." },
  { n: "02", title: "Live Nutrient & pH Flow", body: "Track reservoir pH and EC while automated pump programs drive NFT, ebb-and-flow, or drip zones on your exact crop schedule." },
  { n: "03", title: "Precision Climate & Photoperiod", body: "Coordinate canopy airflow, exhaust extraction, and day/night LED transitions from one unified facility view." },
];

export function GrowSpaceShowcase() {
  const [near, setNear] = useState(false);
  const [viewer, setViewer] = useState<GrowSpaceViewer | null>(null);
  const [s, setS] = useState<GrowViewerState>({ mode: "all", zoom: 1, canIn: true, canOut: true });
  const [failed, setFailed] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const live = !!viewer && !failed;
  const activeMode = MODES.find((m) => m.id === s.mode) ?? MODES[0];

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (typeof IntersectionObserver === "undefined" || !canCreateWebGL2()) { setFailed(true); return; }
    const observer = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: "320px 0px" });
    const start = () => observer.observe(stage);
    if (document.readyState === "complete") start(); else window.addEventListener("load", start, { once: true });
    return () => { window.removeEventListener("load", start); observer.disconnect(); };
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!near || !host) return;
    let cancelled = false; let created: GrowSpaceViewer | null = null;
    import("../growspace/viewer.js")
      .then(({ createGrowSpaceViewer }) => createGrowSpaceViewer(host, { onChange: (n) => !cancelled && setS(n), onLost: () => !cancelled && setFailed(true) }))
      .then((v) => { if (cancelled) v.dispose(); else { created = v; setViewer(v); } })
      .catch(() => !cancelled && setFailed(true));
    return () => { cancelled = true; created?.dispose(); };
  }, [near]);

  const stageClass = "gs3d-stage" + (live ? " is-live" : "") + (failed ? " is-static" : "");
  return (
    <section className="gs3d section" id="growspace" aria-labelledby="gs3d-title">
      <div className="container">
        <div className="section__head" data-reveal>
          <p className="eyebrow">Live grow space</p>
          <h2 className="section__title" id="gs3d-title">See how the whole room stays on site.</h2>
          <p className="section__lede">Explore an interactive 3D commercial grow room. Follow nutrient flow through the channels, trace canopy airflow, switch day and night cycles, and see how every sensor reading loops strictly inside your facility.</p>
        </div>
        <div className={stageClass} ref={stageRef}>
          <div className="gs3d-glow" aria-hidden="true" />
          <div className="gs3d-hud">
            <div className="gs3d-badge mono"><span className="gs3d-dot" aria-hidden="true" />LOCAL ON-SITE LOOP · NO CLOUD REQUIRED</div>
            <dl className="gs3d-metrics">
              <div><dt className="mono">Air Temp</dt><dd className="mono">72.4°F</dd></div>
              <div><dt className="mono">Humidity</dt><dd className="mono">62% RH</dd></div>
              <div><dt className="mono">Reservoir</dt><dd className="mono">pH 6.02</dd></div>
              <div><dt className="mono">Air Quality</dt><dd className="mono">98% AQ</dd></div>
            </dl>
          </div>
          <div className="gs3d-view" ref={hostRef} tabIndex={live ? 0 : -1} role="application" aria-label="Interactive 3D animated commercial hydroponic grow space. Drag or use arrow keys to rotate, plus and minus to zoom, Home to reset.">
            <img className="gs3d-still" src="/models/growspace-still.webp" alt="Interactive 3D cutaway of a commercial hydroponic grow room with multi-tier NFT racks, animated nutrient flow, airflow, and local on-site sensor loop" loading="lazy" />
          </div>
          <p className="gs3d-note mono" aria-live="polite">{activeMode.note}</p>
          <div className="gs3d-dock" role="toolbar" aria-label="3D grow space system modes and camera controls">
            <div className="gs3d-grp gs3d-modes">
              {MODES.map((m) => (
                <button key={m.id} type="button" className="gs3d-btn" data-c={m.id} aria-pressed={s.mode === m.id} disabled={!live} onClick={() => viewer?.setMode(m.id)}>{m.label}</button>
              ))}
            </div>
            <div className="gs3d-grp gs3d-cam">
              <button type="button" className="gs3d-btn gs3d-btn--icon" data-c="out" aria-label="Zoom out" disabled={!live || !s.canOut} onClick={() => viewer?.zoomOut()}><Icon d={I.minus} /></button>
              <span className="gs3d-zoom mono">{Math.round(s.zoom * 100)}%</span>
              <button type="button" className="gs3d-btn gs3d-btn--icon" data-c="in" aria-label="Zoom in" disabled={!live || !s.canIn} onClick={() => viewer?.zoomIn()}><Icon d={I.plus} /></button>
              <button type="button" className="gs3d-btn gs3d-btn--icon" data-c="reset" aria-label="Reset 3D view" disabled={!live} onClick={() => viewer?.reset()}><Icon d={I.reset} /></button>
            </div>
          </div>
        </div>
        <ol className="gs3d-pillars" data-reveal>
          {PILLARS.map((item) => (
            <li key={item.n} className="gs3d-pillar">
              <span className="gs3d-pillar__n mono">{item.n}</span>
              <h3 className="gs3d-pillar__title">{item.title}</h3>
              <p className="gs3d-pillar__body">{item.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}