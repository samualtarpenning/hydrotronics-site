const TIERS = [
  {
    name: "Single Zone",
    tag: "One grow space",
    desc: "Full climate control, scheduling, reports and vision for a single zone.",
    items: ["Edge controller with local kiosk", "Drag scheduling and stage presets", "36-report library with CSV / PDF export", "Live vision and twice-daily stills"],
    cta: "Request quote",
  },
  {
    name: "Multi-Zone Facility",
    tag: "Growing operations",
    desc: "Coordinate several zones with shared reporting, alarm tracking and fleet updates.",
    items: ["Everything in Single Zone", "Per-zone schedules and stage profiles", "Facility-wide reports and adherence", "Fleet updates with automatic rollback"],
    cta: "Request quote",
    featured: true,
  },
  {
    name: "Enterprise Custom",
    tag: "Commercial scale",
    desc: "Scoped with your team around facility layout, integrations and reporting needs.",
    items: ["Facility scoping workshop", "Custom deployment planning", "Integration and data-export review", "Rollout and training plan"],
    cta: "Scope your facility",
  },
];

export function Tiers({ onDemo }: { onDemo: (tier: string) => void }) {
  return (
    <section className="tiers section" id="tiers" aria-labelledby="tiers-title">
      <div className="container">
        <div className="section__head" data-reveal>
          <p className="eyebrow">Commercial deployment</p>
          <h2 className="section__title" id="tiers-title">
            Sized to your facility.
          </h2>
        </div>
        <div className="tiers__grid">
          {TIERS.map((t, i) => (
            <article key={t.name} className={`tier${t.featured ? " tier--featured" : ""}`} data-reveal style={{ transitionDelay: `${i * 90}ms` }}>
              <p className="tier__tag mono">{t.tag}</p>
              <h3 className="tier__name">{t.name}</h3>
              <p className="tier__desc">{t.desc}</p>
              <ul className="tier__list">
                {t.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              <button className={`btn ${t.featured ? "btn--primary" : "btn--ghost"}`} onClick={() => onDemo(t.name)}>
                {t.cta}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
