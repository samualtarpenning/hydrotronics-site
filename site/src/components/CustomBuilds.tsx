const STEPS = [
  { n: "01", title: "Facility Audit & Spec", body: "Map rooms, irrigation manifolds, target metrics, existing wiring, and compliance outputs." },
  { n: "02", title: "Hardware & Network Blueprint", body: "Select sensors, relay counts, cameras, local network layout, and fail-safe power-loss behavior." },
  { n: "03", title: "Platform & Logic Tailoring", body: "Configure zone views, drag-schedule defaults, custom safety interlocks, alarms, and report exports." },
  { n: "04", title: "Commissioning & Handover", body: "On-site verification, burn-in testing, operator walkthrough, and rollback-ready update pipeline." },
];

const MODULES = [
  { tag: "Topology", title: "Zones & Multi-Room Layout", body: "Single rooms, tiered racks, or multi-bay grow houses with isolated schedules and alarm routing per zone." },
  { tag: "Sensing", title: "Custom Sensor Suites", body: "Core air temp, humidity, pH, and air quality, extendable with EC, dissolved oxygen, CO₂, substrate, or flow probes." },
  { tag: "Actuation", title: "Relays, Valves & Safety", body: "Custom channel counts, pump run cutoffs, anti-short-cycle guards, interlocks, and fail-safe power-loss states." },
  { tag: "Recipes", title: "Crop & Stage Programs", body: "Tailored photoperiods, VPD targets, and NFT, ebb & flow, drip, or custom pulse irrigation for strawberries and specialty crops." },
  { tag: "Data", title: "Reports & Integrations", body: "Adapted KPIs, buyer and compliance CSV/PDF exports, retention windows, and API data pipelines for your internal tools." },
  { tag: "Access", title: "Kiosk, Desktop & Network", body: "Custom floor-kiosk views, Windows command console layout, fully air-gapped operation, or encrypted remote access." },
];

export function CustomBuilds({ onDemo }: { onDemo: (scope: string) => void }) {
  return (
    <section className="custom section" id="custom" aria-labelledby="custom-title">
      <div className="container">
        <div className="section__head" data-reveal>
          <p className="eyebrow">Custom implementations</p>
          <h2 className="section__title" id="custom-title">
            Built around your grow space.
          </h2>
          <p className="section__lede custom__lede">
            We start from a proven local-first platform and engineer every deployment around your rooms, hardware, crop
            recipes, and reporting requirements.
          </p>
        </div>

        <ol className="process__grid" aria-label="Bespoke engineering process">
          {STEPS.map((s, i) => (
            <li key={s.n} className="process__step" data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="process__n mono">{s.n}</span>
              <h3 className="process__title">{s.title}</h3>
              <p className="process__body">{s.body}</p>
            </li>
          ))}
        </ol>

        <div className="custom__grid">
          {MODULES.map((m, i) => (
            <article key={m.tag} className="custom__card" data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
              <div className="custom__cardhead">
                <span className="custom__tag mono">{m.tag}</span>
                <span className="custom__idx mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="custom__cardtitle">{m.title}</h3>
              <p className="custom__cardbody">{m.body}</p>
            </article>
          ))}
        </div>

        <div className="custom__cta" data-reveal>
          <div className="custom__ctacopy">
            <h3 className="custom__ctatitle">Have a facility spec or retrofit in mind?</h3>
            <p className="custom__ctasub">Share your room count, irrigation method, and goals to start a custom engineering scope.</p>
          </div>
          <button className="btn btn--primary" onClick={() => onDemo("Custom Implementation")}>
            Start a Custom Scope
          </button>
        </div>
      </div>
    </section>
  );
}
