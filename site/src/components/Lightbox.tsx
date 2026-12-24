import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { KIND_PILL, SCREENS, screenIndex } from "../data/screens";

interface LightboxApi {
  /** Open the viewer on a gallery item, identified by its screenshot base name. */
  openShot: (shot: string, trigger?: HTMLElement | null) => void;
}

const Ctx = createContext<LightboxApi>({ openShot: () => {} });
export const useLightbox = () => useContext(Ctx);

export function LightboxProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const touchX = useRef<number | null>(null);
  const [state, setState] = useState<{ open: boolean; list: number[]; i: number }>({ open: false, list: [], i: 0 });

  const openShot = useCallback((shot: string, t?: HTMLElement | null) => {
    const idx = screenIndex(shot);
    if (idx < 0) return;
    trigger.current = t ?? (document.activeElement as HTMLElement | null);
    setState({ open: true, list: SCREENS.map((_, n) => n), i: idx });
  }, []);

  const openList = useCallback((list: number[], idx: number, t?: HTMLElement | null) => {
    trigger.current = t ?? (document.activeElement as HTMLElement | null);
    setState({ open: true, list, i: Math.max(0, list.indexOf(idx)) });
  }, []);

  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);
  const step = useCallback((d: number) => setState((s) => ({ ...s, i: (s.i + d + s.list.length) % s.list.length })), []);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (state.open && !d.open) {
      d.showModal();
      document.documentElement.classList.add("lb-lock");
    }
    if (!state.open && d.open) d.close();
  }, [state.open]);

  const onClosed = () => {
    document.documentElement.classList.remove("lb-lock");
    setState((s) => ({ ...s, open: false }));
    trigger.current?.focus?.({ preventScroll: true });
  };

  useEffect(() => {
    if (!state.open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.open, step]);

  const item = SCREENS[state.list[state.i] ?? 0];
  const total = state.list.length;

  // Expose list-aware opening for the gallery through a module-level setter.
  listOpener.current = openList;

  return (
    <Ctx.Provider value={{ openShot }}>
      {children}
      <dialog
        ref={ref}
        className="lb"
        aria-labelledby="lb-title"
        onClose={onClosed}
        onKeyDown={(e) => {
          if (e.key !== "Tab") return;
          const f = Array.from(ref.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? []);
          if (!f.length) return;
          const first = f[0];
          const last = f[f.length - 1];
          const active = document.activeElement;
          if (e.shiftKey && (active === first || !ref.current?.contains(active))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && (active === last || !ref.current?.contains(active))) {
            e.preventDefault();
            first.focus();
          }
        }}
        onClick={(e) => {
          if (e.target === ref.current || (e.target as HTMLElement).classList.contains("lb__stage")) close();
        }}
      >
        {state.open && item && (
          <div className="lb__panel">
            <div className="lb__bar">
              <span className={`lb__pill mono lb__pill--${item.kind}`}>{KIND_PILL[item.kind]}</span>
              <span className="lb__count mono" aria-live="polite">
                {String(state.i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <button className="lb__close" aria-label="Close viewer" onClick={close} autoFocus>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div
              className="lb__stage"
              onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
              onTouchEnd={(e) => {
                if (touchX.current === null) return;
                const dx = e.changedTouches[0].clientX - touchX.current;
                touchX.current = null;
                if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
              }}
            >
              <button className="lb__nav lb__nav--prev" aria-label="Previous screen" onClick={() => step(-1)}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
              <figure className={`lb__figure lb__figure--${item.kind}`} key={item.id}>
                <picture>
                  <source srcSet={`/screenshots/${item.shot}.webp`} type="image/webp" />
                  <img src={`/screenshots/${item.shot}.png`} alt={item.alt} width={item.w} height={item.h} decoding="async" />
                </picture>
              </figure>
              <button className="lb__nav lb__nav--next" aria-label="Next screen" onClick={() => step(1)}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>

            <div className="lb__meta">
              <span className="lb__count lb__count--mobile mono" aria-hidden="true">
                {String(state.i + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <h2 className="lb__title" id="lb-title">
                {item.report ? <span className="mono lb__rid">{item.report} · </span> : null}
                {item.title}
              </h2>
              <p className="lb__caption">{item.caption}</p>
            </div>
          </div>
        )}
      </dialog>
    </Ctx.Provider>
  );
}

const listOpener: { current: (list: number[], idx: number, t?: HTMLElement | null) => void } = { current: () => {} };
/** Open the viewer on a subset (the gallery's current filter), starting at item index `idx` in SCREENS. */
export const openLightboxList = (list: number[], idx: number, t?: HTMLElement | null) => listOpener.current(list, idx, t);
