import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { LogoMark } from "./Logo";
import { Shot } from "./Shot";
import { usePrefersReducedMotion, useScroll } from "../hooks/motion";

interface Screen {
  id: string;
  label: string;
  shot: string;
  alt: string;
}

const SCREENS: Screen[] = [
  { id: "climate", label: "Climate & VPD", shot: "reports-climate-1280x800", alt: "Hydrotronics climate and VPD report on the command desktop" },
  { id: "scheduling", label: "Scheduling", shot: "scheduling-canvas-1280x800", alt: "Hydrotronics drag-native scheduling canvas on the command desktop" },
  { id: "vision", label: "Live Vision", shot: "vision-live-1280x800", alt: "Hydrotronics live facility vision on the command desktop" },
  { id: "fleet", label: "Fleet Updates", shot: "fleet-updates-1280x800", alt: "Hydrotronics fleet updates screen on the command desktop" },
];

/* Windows keyboard deck, top to bottom. A number is a blank key of that relative width. */
type Key = string | number | { w: number; label?: string; win?: boolean; half?: "up" | "down" };
const ROWS: Key[][] = [
  ["Esc", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "Del"],
  ["\u0060", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "=", { w: 2, label: "Backspace" }],
  [{ w: 1.5, label: "Tab" }, "Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P", "[", "]", { w: 1.5, label: "\\" }],
  [{ w: 1.8, label: "Caps" }, "A", "S", "D", "F", "G", "H", "J", "K", "L", ";", "'", { w: 2.2, label: "Enter" }],
  [{ w: 2.3, label: "Shift" }, "Z", "X", "C", "V", "B", "N", "M", ",", ".", "/", { w: 2.7, label: "Shift" }],
  [{ w: 1.25, label: "Ctrl" }, { w: 1.25, win: true }, { w: 1.25, label: "Alt" }, 6.25, { w: 1.25, label: "Alt" }, { w: 1.25, label: "Ctrl" }, "\u25C0", { w: 1, half: "up" }, "\u25B6"],
];

const keyWidth = (k: Key) => (typeof k === "number" ? k : typeof k === "string" ? 1 : k.w);

function WinIcon() {
  return (
    <svg className="laptop__win" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M1 3.2 7.2 2.3v5.3H1V3.2Zm7.1-1L15 1v6.6H8.1V2.2ZM1 8.5h6.2v5.3L1 12.9V8.5Zm7.1 0H15V15l-6.9-1.1V8.5Z" />
    </svg>
  );
}

function Keycap({ k }: { k: Key }) {
  const style = { "--w": keyWidth(k) } as CSSProperties;
  if (typeof k === "number") return <span className="laptop__key" style={style} />;
  if (typeof k === "string")
    return (
      <span className="laptop__key" style={style}>
        <i>{k}</i>
      </span>
    );
  if (k.win)
    return (
      <span className="laptop__key" style={style}>
        <WinIcon />
      </span>
    );
  if (k.half)
    return (
      <span className="laptop__key laptop__key--split" style={style}>
        <b className="laptop__half"><i>{"\u25B2"}</i></b>
        <b className="laptop__half"><i>{"\u25BC"}</i></b>
      </span>
    );
  return (
    <span className="laptop__key laptop__key--legend" style={style}>
      <i>{k.label}</i>
    </span>
  );
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Scroll-linked 3D lid-open showcase of a matte-black Windows laptop (Surface Laptop / XPS style). */
export function LaptopScroll() {
  const wrap = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useScroll(() => {
    const el = wrap.current;
    if (!el) return;
    if (reduced) {
      el.style.setProperty("--p", "1");
      return;
    }
    const rect = el.getBoundingClientRect();
    const span = Math.max(1, rect.height - window.innerHeight);
    const p = clamp01(-rect.top / span);
    const mobile = window.innerWidth <= 767;
    const short = window.innerHeight < 760;

    const headT = easeInOut(range(p, 0, 0.42));
    const lidT = easeOut(range(p, 0, 0.45));
    const deckT = easeOut(range(p, 0.45, 0.56));

    const s0 = mobile ? 0.92 : 0.84;
    const deck = el.querySelector<HTMLElement>(".laptop__deck");
    const pullMax = deck ? deck.offsetHeight * 0.92 : 0;
    const lidEl = el.querySelector<HTMLElement>(".laptop__lid");
    const lidH = (lidEl?.offsetWidth ?? 600) * 0.625;
    const s1 = mobile ? 1.06 : Math.min(1.62, Math.max(1.1, (window.innerHeight * (short ? 0.6 : 0.64)) / lidH));

    const set = (k: string, v: string) => el.style.setProperty(k, v);
    set("--p", p.toFixed(4));
    set("--head-o", (1 - headT).toFixed(4));
    set("--head-y", (-70 * headT).toFixed(2) + "px");
    set("--head-pe", headT > 0.6 ? "none" : "auto");
    set("--lid-rx", (-28 * (1 - lidT)).toFixed(3) + "deg");
    // Hold the deck just above the switcher until the keyboard has faded, then grow to full size.
    const sHold = mobile ? 1.0 : 1.15;
    const growLate = easeInOut(range(p, 0.56, 0.88));
    const scale = p < 0.42 ? lerp(s0, sHold, easeInOut(range(p, 0.04, 0.42))) : lerp(sHold, s1, growLate);
    const yEnd = mobile ? 40 : -92;
    const yHold = mobile ? 8 : -37;
    const lapY = p < 0.42 ? lerp(0, yHold, easeInOut(range(p, 0.04, 0.42))) : lerp(yHold, yEnd, growLate);
    set("--lap-s", scale.toFixed(4));
    set("--lap-y", lapY.toFixed(2) + "px");
    set("--deck-pull", (pullMax * deckT).toFixed(1) + "px");
    set("--deck-o", (1 - deckT).toFixed(4));
    set("--deck-y", (deckT * 28).toFixed(2) + "px");
    set("--deck-s", lerp(1, 0.94, deckT).toFixed(4));
  });

  // Re-evaluate once reduced-motion preference resolves.
  useEffect(() => {
    window.dispatchEvent(new Event("scroll"));
  }, [reduced]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : SCREENS.length - 1)) % SCREENS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className="laptop" id="console" ref={wrap} aria-labelledby="console-title">
      <div className="laptop__stage">
        <div className="laptop__head">
          <p className="eyebrow">Command console</p>
          <h2 className="laptop__title" id="console-title">
            Precision, unfolded.
          </h2>
          <p className="laptop__sub">Configured for your zones, devices, and reporting workflows in one dark Windows console.</p>
        </div>

        <div className="laptop__laptop" aria-hidden="false">
          <div className="laptop__lid">
            <div className="laptop__bezel">
              <span className="laptop__cam" aria-hidden="true" />
              <div className="laptop__screen" role="tabpanel" id="console-screen" aria-labelledby={`console-tab-${SCREENS[active].id}`}>
                {SCREENS.map((s, i) => (
                  <Shot
                    key={s.id}
                    name={s.shot}
                    alt={i === active ? s.alt : ""}
                    className={`laptop__shot${i === active ? " is-active" : ""}`}
                  />
                ))}
                <span className="laptop__sheen" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div className="laptop__deck" aria-hidden="true">
            <div className="laptop__hinge" />
            <div className="laptop__base">
              <div className="laptop__grille laptop__grille--l" />
              <div className="laptop__keys">
                {ROWS.map((row, r) => (
                  <div className={"laptop__row" + (r === 0 ? " laptop__row--fn" : "")} key={r}>
                    {row.map((k, c) => (
                      <Keycap k={k} key={c} />
                    ))}
                  </div>
                ))}
              </div>
              <div className="laptop__grille laptop__grille--r" />
              <div className="laptop__palm">
                <span className="laptop__badge">
                  <LogoMark size={18} tone="light" />
                </span>
                <span className="laptop__trackpad" />
              </div>
              <span className="laptop__indent" />
            </div>
          </div>
        </div>

        <div className="laptop__switch" role="tablist" aria-label="Console screen" onKeyDown={onKey}>
          {SCREENS.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              role="tab"
              id={`console-tab-${s.id}`}
              aria-selected={i === active}
              aria-controls="console-screen"
              tabIndex={i === active ? 0 : -1}
              className={`laptop__pill${i === active ? " is-active" : ""}`}
              onClick={() => setActive(i)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
