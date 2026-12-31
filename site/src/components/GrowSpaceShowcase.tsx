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

export const TOUR_STEPS: { id: GrowMode; label: string; caption: string }[] = [
  { id: "all", label: "All Systems", caption: "Every system. One screen." },
  { id: "local", label: "Local Data", caption: "Your data never leaves the building." },
  { id: "water", label: "Water & pH", caption: "pH and dosing, handled." },
  { id: "climate", label: "Climate & Air", caption: "Climate on target, hands-free." },
  { id: "night", label: "Night Cycle", caption: "Lights on schedule, every night." },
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

function shouldSkip3d() {
  if (typeof window === "undefined") return true;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return true;
  return !canCreateWebGL2();
}

function afterFirstPaint(cb: () => void) {
  let idleId = 0;
  let timeoutId = 0;
  const raf = requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      const ric = window.requestIdleCallback;
      if (typeof ric === "function") idleId = ric(() => cb(), { timeout: 1800 });
      else timeoutId = window.setTimeout(cb, 400);
    });
  });
  return () => {
    cancelAnimationFrame(raf);
    if (idleId && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleId);
    if (timeoutId) window.clearTimeout(timeoutId);
  };
}

export function GrowSpaceShowcase() {
  const [armed, setArmed] = useState(false);
  const [viewer, setViewer] = useState<GrowSpaceViewer | null>(null);
  const [s, setS] = useState<GrowViewerState>({ mode: "all", zoom: 1, canIn: true, canOut: true, touring: true });
  const [failed, setFailed] = useState(false);
  const [staticMode, setStaticMode] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const live = !!viewer && !failed;
  const active = TOUR_STEPS.find((m) => m.id === s.mode) ?? TOUR_STEPS[0];

  useEffect(() => {
    if (shouldSkip3d()) { setStaticMode(true); setFailed(true); return; }
    const img = document.querySelector<HTMLImageElement>(".gs3d-still");
    let cancelPaint = () => {};
    const start = () => { cancelPaint = afterFirstPaint(() => setArmed(true)); };
    if (img && !img.complete) {
      img.addEventListener("load", start, { once: true });
      img.addEventListener("error", start, { once: true });
      return () => { img.removeEventListener("load", start); img.removeEventListener("error", start); cancelPaint(); };
    }
    start();
    return () => cancelPaint();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!armed || !host || staticMode) return;
    let cancelled = false; let created: GrowSpaceViewer | null = null;
    import("../growspace/viewer.js")
      .then(({ createGrowSpaceViewer }) => createGrowSpaceViewer(host, {
        onChange: (n) => !cancelled && setS(n),
        onLost: () => !cancelled && setFailed(true),
        onReady: () => { if (!cancelled && created) setViewer(created); },
      }))
      .then((v) => {
        created = v;
        if (cancelled) v.dispose();
        else setViewer(v);
      })
      .catch(() => !cancelled && setFailed(true));
    return () => { cancelled = true; created?.dispose(); };
  }, [armed, staticMode]);

  const pickMode = (id: GrowMode) => {
    if (viewer) viewer.setMode(id);
    else setS((prev) => ({ ...prev, mode: id, touring: false }));
  };

  const stageClass = "gs3d-stage" + (live ? " is-live" : "") + (failed || staticMode ? " is-static" : "");
  return (
    <div
      className={stageClass}
      ref={stageRef}
      onMouseEnter={() => viewer?.pauseTour()}
      onMouseLeave={() => viewer?.resumeTour()}
    >
      <div className="gs3d-glow" aria-hidden="true" />
      <div className="gs3d-hud">
        <div className="gs3d-badge mono"><span className="gs3d-dot" aria-hidden="true" />LOCAL ON-SITE LOOP · NO CLOUD REQUIRED</div>
        <dl className="gs3d-metrics">
          <div><dt className="mono">Air Temp</dt><dd className="mono">72.4°F</dd></div>
          <div><dt className="mono">Humidity</dt><dd className="mono">62% RH</dd></div>
          <div><dt className="mono">Reservoir</dt><dd className="mono">pH 6.02</dd></div>
          <div role="group" aria-label="CO2, 850 parts per million"><dt className="mono">CO₂</dt><dd className="mono">850 ppm</dd></div>
        </dl>
      </div>
      <div className="gs3d-view" ref={hostRef} tabIndex={live ? 0 : -1} role="application" aria-label="Interactive 3D animated commercial hydroponic grow space. Drag or use arrow keys to rotate, plus and minus to zoom, Home to reset.">
        <img
          className="gs3d-still"
          src="/models/growspace-still.webp"
          width={1440}
          height={900}
          alt="Interactive 3D cutaway of a commercial hydroponic grow room with multi-tier NFT racks, animated nutrient flow, airflow, and local on-site sensor loop"
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="gs3d-tour">
        <p className="gs3d-note mono" aria-live="polite">{active.caption}</p>
        <div className="gs3d-dots" role="tablist" aria-label="Grow space tour steps">
          {TOUR_STEPS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="gs3d-dotbtn"
              role="tab"
              aria-label={m.label}
              aria-selected={s.mode === m.id}
              aria-pressed={s.mode === m.id}
              onClick={() => pickMode(m.id)}
            />
          ))}
        </div>
      </div>
      <div className="gs3d-cam" role="toolbar" aria-label="3D camera controls">
        <button type="button" className="gs3d-btn gs3d-btn--icon" aria-label="Zoom out" disabled={!live || !s.canOut} onClick={() => viewer?.zoomOut()}><Icon d={I.minus} /></button>
        <button type="button" className="gs3d-btn gs3d-btn--icon" aria-label="Zoom in" disabled={!live || !s.canIn} onClick={() => viewer?.zoomIn()}><Icon d={I.plus} /></button>
        <button type="button" className="gs3d-btn gs3d-btn--icon" aria-label="Reset 3D view" disabled={!live} onClick={() => viewer?.reset()}><Icon d={I.reset} /></button>
      </div>
    </div>
  );
}
