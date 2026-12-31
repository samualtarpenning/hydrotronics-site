import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Shot } from "./Shot";
import { useLightbox } from "./Lightbox";
import { SCREENS } from "../data/screens";
import { usePrefersReducedMotion } from "../hooks/motion";

interface View {
  id: string;
  label: string;
  shot: string;
  alt: string;
}
interface Tab {
  id: string;
  label: string;
  anchor?: string;
  kicker: string;
  headline: string;
  bullets: string[];
  views: View[];
}

const TABS: Tab[] = [
  {
    id: "scheduling",
    label: "Scheduling",
    anchor: "scheduling",
    kicker: "Drag-native scheduling",
    headline: "Draw the day. The garden follows.",
    bullets: [
      "Drag empty space to create a rule, drag a block to move it, drag an edge to resize. 5-minute snap, Shift for 1 minute.",
      "Conflicts highlight live before anything is saved, with a 6-second instant undo after every edit.",
      "Stage presets for Propagation, Vegetative and Fruiting, plus NFT, Ebb & flow and Drip pump programs you preview first.",
    ],
    views: [
      { id: "canvas", label: "Canvas", shot: "scheduling-canvas-1280x800", alt: "Hydrotronics Timers canvas with a 24-hour timeline for Lights, Pumps, Fans and Exhaust" },
      { id: "drag", label: "Drag Controls", shot: "scheduling-drag-1280x800", alt: "Drag states on the Timers timeline: moving, creating and resizing rules, with an overlap warning" },
      { id: "presets", label: "Presets", shot: "scheduling-presets-1280x800", alt: "Presets drawer previewing an NFT continuous film pump program before applying" },
    ],
  },
  {
    id: "reports",
    label: "Reports & Analytics",
    kicker: "Audit-ready reporting",
    headline: "Every hour, accounted for.",
    bullets: [
      "Climate & VPD reports with day and night target bands, data coverage and Botrytis wetness risk.",
      "Operations reports show schedule adherence, time in range, device uptime and pump cycles.",
      "Export any report to CSV or PDF for buyers, auditors and crop reviews.",
    ],
    views: [
      { id: "climate", label: "Climate & VPD", shot: "reports-climate-1280x800", alt: "Climate and VPD report with KPI strip, temperature and humidity chart, VPD trend and Botrytis risk" },
      { id: "ops", label: "Operations & Adherence", shot: "reports-operations-1280x800", alt: "Operations and adherence report with schedule adherence bars, time in range and equipment runtime" },
    ],
  },
  {
    id: "vision",
    label: "Live Vision",
    kicker: "Live facility vision",
    headline: "See the garden from anywhere.",
    bullets: [
      "Live camera view with garden readings alongside: air temperature, humidity, VPD and pH.",
      "Capture a still on demand, or let the twice-daily morning and evening archive build itself.",
      "Turn archived stills into a time-lapse of the whole crop cycle.",
    ],
    views: [{ id: "live", label: "Garden now", shot: "vision-live-1280x800", alt: "Live garden camera view with readings panel and still archive" }],
  },
  {
    id: "updates",
    label: "Fleet Updates",
    kicker: "Fleet updates",
    headline: "Update everything. Roll back anything.",
    bullets: [
      "See available updates for the server, kiosk, relay controller, camera and services in one place.",
      "Every package is verified before install; if one fails, the system returns to its previous version.",
      "Optional install windows while lights are off, so updates never interrupt the photoperiod.",
    ],
    views: [{ id: "available", label: "Updates available", shot: "fleet-updates-1280x800", alt: "Updates center listing available updates and update settings" }],
  },
];

interface SpringState {
  tx: number;
  ty: number;
  tz: number;
  cx: number;
  cy: number;
  cz: number;
  gx: number;
  gy: number;
  ga: number;
  tga: number;
  raf: number;
}

export function Showcase() {
  const [tab, setTab] = useState(0);
  const [view, setView] = useState<Record<string, number>>({});
  const frame = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const springRef = useRef<SpringState>({ tx: 0, ty: 0, tz: 0, cx: 0, cy: 0, cz: 0, gx: 50, gy: 30, ga: 0, tga: 0, raf: 0 });
  const { openShot } = useLightbox();
  const reduced = usePrefersReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const active = TABS[tab];
  const vi = view[active.id] ?? 0;
  const current = active.views[Math.min(vi, active.views.length - 1)];

  const applyTransform = () => {
    const el = frame.current;
    if (!el) return;
    const s = springRef.current;
    el.style.transform = `perspective(1600px) rotateX(${s.cx.toFixed(3)}deg) rotateY(${s.cy.toFixed(3)}deg) translate3d(0, ${s.cz.toFixed(2)}px, 0)`;
    el.style.setProperty("--sheen-x", `${s.gx.toFixed(1)}%`);
    el.style.setProperty("--sheen-y", `${s.gy.toFixed(1)}%`);
    el.style.setProperty("--sheen-a", s.ga.toFixed(3));
  };

  const stepSpring = () => {
    const s = springRef.current;
    s.raf = 0;
    const k = 0.14;
    s.cx += (s.tx - s.cx) * k;
    s.cy += (s.ty - s.cy) * k;
    s.cz += (s.tz - s.cz) * k;
    s.ga += (s.tga - s.ga) * k;
    applyTransform();
    const settled =
      Math.abs(s.tx - s.cx) < 0.008 &&
      Math.abs(s.ty - s.cy) < 0.008 &&
      Math.abs(s.tz - s.cz) < 0.02 &&
      Math.abs(s.tga - s.ga) < 0.005;
    if (!settled) {
      s.raf = requestAnimationFrame(stepSpring);
    } else {
      s.cx = s.tx;
      s.cy = s.ty;
      s.cz = s.tz;
      s.ga = s.tga;
      applyTransform();
    }
  };

  const kickSpring = () => {
    if (reduced || springRef.current.raf) return;
    springRef.current.raf = requestAnimationFrame(stepSpring);
  };

  useEffect(() => {
    const clearRect = () => {
      rectRef.current = null;
    };
    window.addEventListener("scroll", clearRect, { passive: true });
    window.addEventListener("resize", clearRect, { passive: true });
    return () => {
      window.removeEventListener("scroll", clearRect);
      window.removeEventListener("resize", clearRect);
      if (springRef.current.raf) cancelAnimationFrame(springRef.current.raf);
    };
  }, []);

  useEffect(() => {
    if (!reduced) return;
    const s = springRef.current;
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.tx = s.ty = s.tz = s.cx = s.cy = s.cz = s.ga = s.tga = 0;
    if (frame.current) {
      frame.current.style.transform = "";
      frame.current.style.setProperty("--sheen-a", "0");
    }
  }, [reduced]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (tab + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  const onEnter = (e: PointerEvent) => {
    if (reduced || !frame.current || e.pointerType !== "mouse") return;
    rectRef.current = frame.current.getBoundingClientRect();
  };
  const onMove = (e: PointerEvent) => {
    if (reduced || !frame.current || e.pointerType !== "mouse") return;
    const r = rectRef.current ?? (rectRef.current = frame.current.getBoundingClientRect());
    const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
    const s = springRef.current;
    s.tx = -ny * 2.2;
    s.ty = nx * 2.8;
    s.tz = -3;
    s.gx = (nx + 0.5) * 100;
    s.gy = (ny + 0.5) * 100;
    s.tga = 0.14;
    kickSpring();
  };
  const onLeave = () => {
    rectRef.current = null;
    const s = springRef.current;
    s.tx = 0;
    s.ty = 0;
    s.tz = 0;
    s.tga = 0;
    kickSpring();
  };

  return (
    <section className="showcase section" id="scheduling" aria-labelledby="showcase-title">
      <div className="container">
        <div className="section__head" data-reveal>
          <p className="eyebrow">The platform</p>
          <h2 className="section__title" id="showcase-title">
            One console for the whole grow space.
          </h2>
          <p className="section__lede">
            Adapted to your zone layout, schedules, reports, and camera placements — operated from your Windows console
            and floor kiosk.
          </p>
        </div>

        <div className="switcher" role="tablist" aria-label="Platform areas" onKeyDown={onKey} data-reveal>
          <span
            className="switcher__thumb"
            style={{ width: `calc((100% - 8px) / ${TABS.length})`, transform: `translate3d(${tab * 100}%, 0, 0)` }}
            aria-hidden="true"
          />
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => (tabRefs.current[i] = el)}
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={i === tab}
              aria-controls="showcase-panel"
              tabIndex={i === tab ? 0 : -1}
              className="switcher__tab"
              onClick={() => setTab(i)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="showcase__grid" role="tabpanel" id="showcase-panel" aria-labelledby={`tab-${active.id}`}>
          <div className="showcase__copies">
            {TABS.map((t, i) => {
              const tvi = view[t.id] ?? 0;
              const paneActive = i === tab;
              return (
                <div
                  key={t.id}
                  className={`showcase__copy${paneActive ? " is-active" : ""}`}
                  aria-hidden={!paneActive}
                >
                  <p className="eyebrow">{t.kicker}</p>
                  <h3 className="showcase__headline">{t.headline}</h3>
                  <ul className="bullets">
                    {t.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                  {t.views.length > 1 && (
                    <div className="subpills" role="group" aria-label={`${t.label} views`}>
                      {t.views.map((v, viIdx) => (
                        <button
                          key={v.id}
                          className={`subpill${viIdx === tvi ? " is-active" : ""}`}
                          aria-pressed={viIdx === tvi}
                          tabIndex={paneActive ? 0 : -1}
                          onClick={() => setView((s) => ({ ...s, [t.id]: viIdx }))}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="showcase__stage" onPointerEnter={onEnter} onPointerMove={onMove} onPointerLeave={onLeave} data-reveal>
            <div className="device device--console" ref={frame}>
              <div className="device__sheen" aria-hidden="true" />
              <div className="device__topbar" aria-hidden="true">
                <span className="device__dot" />
                <span className="device__title mono">HYDROTRONICS CONSOLE · {active.label.toUpperCase()}</span>
                <span className="device__status mono">LOCAL · LIVE</span>
              </div>
              <button
                className="device__zoom"
                onClick={(e) => openShot(current.shot, e.currentTarget)}
                aria-label={`Inspect full size: ${current.label}`}
              >
                <span className="device__zoombadge mono" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" /></svg>
                  Inspect full screen
                </span>
              </button>
              <div className="device__screen">
                {TABS.flatMap((t) =>
                  t.views.map((v) => (
                    <Shot
                      key={v.id}
                      name={v.shot}
                      alt={v.alt}
                      className={`device__shot${v.id === current.id ? " is-active" : ""}`}
                    />
                  )),
                )}
              </div>
            </div>
            <div className="device__stand" aria-hidden="true">
              <div className="device__neck" />
              <div className="device__foot" />
            </div>
          </div>
        </div>

        <div className="showcase__more" data-reveal>
          <a className="showcase__morelink" href="#gallery">
            Explore all {SCREENS.length} screens <span aria-hidden="true">↓</span>
          </a>
          <span className="showcase__morenote mono">Command console · Floor kiosk · Report charts</span>
        </div>
      </div>
    </section>
  );
}
