import { useState } from "react";
import { KIND_LABEL, SCREENS, type ScreenItem, type ScreenKind } from "../data/screens";
import { openLightboxList } from "./Lightbox";

type Filter = "all" | ScreenKind;
const ORDER: ScreenKind[] = ["console", "kiosk", "chart"];
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All Screens" },
  { id: "console", label: "Command Console" },
  { id: "kiosk", label: "Floor Kiosk" },
  { id: "chart", label: "Report Charts" },
];

const GROUP_NOTE: Record<ScreenKind, string> = {
  console: "Windows command console · 1280×800",
  kiosk: "Room touchscreen kiosk · 800×480",
  chart: "Report catalog · simulated example data",
};

function Card({ item, idx, onOpen }: { item: ScreenItem; idx: number; onOpen: (idx: number, el: HTMLElement) => void }) {
  return (
    <article className={`gcard gcard--${item.kind}`}>
      <button className="gcard__open" onClick={(e) => onOpen(idx, e.currentTarget)} aria-label={`Inspect full size: ${item.title}`}>
        <span className={`gframe gframe--${item.kind}`}>
          {item.kind === "console" && (
            <span className="gframe__bar" aria-hidden="true">
              <i /><i /><i />
            </span>
          )}
          <span className="gframe__screen">
            <picture>
              <source srcSet={`/screenshots/${item.shot}.webp`} type="image/webp" />
              <img src={`/screenshots/${item.shot}.png`} alt={item.alt} width={item.w} height={item.h} loading="lazy" decoding="async" />
            </picture>
          </span>
          <span className="gcard__zoom mono" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" /></svg>
            Inspect full size
          </span>
        </span>
      </button>
      <div className="gcard__meta">
        <div className="gcard__tags mono">
          <span className={`gcard__pill gcard__pill--${item.kind}`}>
            {item.kind === "console" ? "Console" : item.kind === "kiosk" ? "Kiosk" : item.report}
          </span>
          {item.kind === "chart" && <span className="gcard__sample">Sample dataset</span>}
        </div>
        <h4 className="gcard__title">{item.title}</h4>
        <p className="gcard__caption">{item.caption}</p>
      </div>
    </article>
  );
}

export function SoftwareGallery() {
  const [filter, setFilter] = useState<Filter>("all");
  const count = (f: Filter) => (f === "all" ? SCREENS.length : SCREENS.filter((s) => s.kind === f).length);
  const groups = ORDER.filter((k) => filter === "all" || filter === k);

  const open = (idx: number, el: HTMLElement) => {
    const list = SCREENS.map((s, n) => [s, n] as const)
      .filter(([s]) => filter === "all" || s.kind === filter)
      .map(([, n]) => n);
    openLightboxList(list, idx, el);
  };

  return (
    <section className="gallery section" id="gallery" aria-labelledby="gallery-title">
      <div className="container">
        <div className="section__head" data-reveal>
          <p className="eyebrow">Inside the software</p>
          <h2 className="section__title" id="gallery-title">
            See every screen before you build.
          </h2>
          <p className="section__lede gallery__lede">
            Real interfaces from the Windows command console, the room touchscreen kiosk, and the 36-report catalog — all
            tailored around your facility during commissioning. Click any screen to inspect it full size.
          </p>
        </div>

        <div className="gfilters" role="group" aria-label="Filter screens by surface" data-reveal>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`gfilter${filter === f.id ? " is-active" : ""}`}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label} <span className="gfilter__n mono">({count(f.id)})</span>
            </button>
          ))}
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {count(filter)} screens
        </p>

        {groups.map((k) => {
          const items = SCREENS.map((s, n) => [s, n] as const).filter(([s]) => s.kind === k);
          return (
            <div className={`ggroup ggroup--${k}`} key={k}>
              <div className="ggroup__head">
                <h3 className="ggroup__title">{KIND_LABEL[k]}</h3>
                <span className="ggroup__rule" aria-hidden="true" />
                <span className="ggroup__note mono">
                  {String(items.length).padStart(2, "0")} screens · {GROUP_NOTE[k]}
                </span>
              </div>
              <div className="gallery__grid">
                {items.map(([s, n]) => (
                  <Card key={s.id} item={s} idx={n} onOpen={open} />
                ))}
              </div>
            </div>
          );
        })}

        <p className="gallery__note mono" data-reveal>
          {SCREENS.length} interface views from working Hydrotronics builds. Report charts and in-app reports use sample datasets;
          final screens, labels and layouts are configured per facility.
        </p>
      </div>
    </section>
  );
}
