const PILLARS = [
  { title: "Multi-Bay & Multi-Site", body: "Group racks, rooms, bays, and regional buildings into one unified hierarchy" },
  { title: "Clone Winning Recipes", body: "Roll proven crop profiles across zones in a single audited push" },
  { title: "Exception-First Ops", body: "Operators only get pulled into the rooms that drift out of band" },
  { title: "Local Autonomy", body: "Every site keeps running schedules even if WAN links drop mid-cycle" },
];

const CARDS = [
  { tag: "Fleet recipes", title: "Standardize & push winning cycles", body: "Lock in validated photoperiod, VPD, pH, and irrigation profiles from a top-performing bay and deploy them across newly commissioned rooms with side-by-side adherence tracking." },
  { tag: "Exception routing", title: "Manage by exception, not walkthroughs", body: "Replace clipboard checks with severity-tiered alarm routing, shift escalation paths, and acknowledgement timelines so leads focus strictly on rooms drifting off target." },
  { tag: "Load staggering", title: "Coordinate power & irrigation across bays", body: "Stagger lighting ramps, pump manifolds, and exhaust cycles across high-density rooms to avoid simultaneous peak draw, pressure drops, and breaker trips." },
  { tag: "Shift handovers", title: "Every team on the same shift record", body: "Keep floor technicians, agronomists, and directors aligned with annotated event timelines, manual-override expirations, calibration logs, and timestamped morning/evening stills." },
  { tag: "Multi-site rollout", title: "Staged updates & zero-surprise fleets", body: "Promote software and firmware updates room by room during lights-off windows, verify health checks automatically, and roll back any bay that fails before touching the rest of the site." },
  { tag: "Enterprise traceability", title: "Lot-to-environment audit across buildings", body: "Tie every harvest batch back to the exact climate, nutrient, alarm, and camera history that grew it, feeding food-safety audits, retail buyers, ERP, and BI warehouses via scheduled exports or APIs." },
];

const PHASES = [
  { n: "01", name: "Pilot Bay", scale: "1 zone", body: "Prove sensors, relays, and recipes against your crop and floor plan." },
  { n: "02", name: "Multi-Bay Expansion", scale: "8+ zones", body: "Stagger loads across bays and unify alarm routing and shift handovers." },
  { n: "03", name: "Multi-Site Portfolio", scale: "Multi-facility", body: "Clone standards across buildings and feed central BI through exports or APIs." },
];

export function ScaleOps() {
  return (
    <section className="scale section" id="scale" aria-labelledby="scale-title">
      <div className="container">
        <div className="section__head" data-reveal>
          <p className="eyebrow">Enterprise scale</p>
          <h2 className="section__title" id="scale-title">
            One room or forty bays. <span className="accent-text">Same command layer.</span>
          </h2>
          <p className="section__lede scale__lede">
            When an operation grows past a single head grower watching every screen, Hydrotronics shifts from manual
            checking to standardized recipes, exception-based oversight, and fleet-wide execution.
          </p>
        </div>

        <ul className="scale__pillars" data-reveal aria-label="Large-scale capability architecture">
          {PILLARS.map((p) => (
            <li key={p.title} className="scale__pillar">
              <h3 className="scale__pillartitle">{p.title}</h3>
              <p className="scale__pillarbody">{p.body}</p>
            </li>
          ))}
        </ul>

        <div className="scale__grid">
          {CARDS.map((c, i) => (
            <article key={c.tag} className="scalecard" data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
              <div className="scalecard__head">
                <span className="scalecard__tag mono">{c.tag}</span>
                <span className="scalecard__idx mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="scalecard__title">{c.title}</h3>
              <p className="scalecard__body">{c.body}</p>
            </article>
          ))}
        </div>

        <div className="rollout" data-reveal>
          <div className="rollout__label">
            <span className="rollout__badge mono">Illustrative workflow</span>
            <p className="rollout__caption">A representative path from first bay to multi-site portfolio.</p>
          </div>
          <ol className="rollout__steps" aria-label="Illustrative rollout workflow">
            {PHASES.map((p) => (
              <li key={p.n} className="rollout__step">
                <div className="rollout__top">
                  <span className="mono rollout__n">{p.n}</span>
                  <span className="mono rollout__scale">{p.scale}</span>
                </div>
                <h3 className="rollout__name">{p.name}</h3>
                <p className="rollout__body">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <p className="scale__note mono" data-reveal>
          Representative large-scale architecture and capabilities — scoped and configured per multi-site implementation.
        </p>
      </div>
    </section>
  );
}
