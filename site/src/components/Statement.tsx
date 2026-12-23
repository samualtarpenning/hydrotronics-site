const ITEMS = [
  "Custom sensor suites",
  "Multi-zone topology",
  "Drag scheduling",
  "36 adaptable reports",
  "Relay & valve mapping",
  "Live garden vision",
  "Time-lapse archive",
  "Fail-safe interlocks",
  "Air-gapped or remote",
  "NFT · Ebb & flow · Drip · Custom",
];

export function Statement() {
  const row = (hidden: boolean) => (
    <ul className="ticker__row" aria-hidden={hidden || undefined}>
      {ITEMS.map((t) => (
        <li key={t}>
          <span className="ticker__dot" aria-hidden="true" />
          {t}
        </li>
      ))}
    </ul>
  );
  return (
    <section className="statement" aria-labelledby="statement-title">
      <div className="container statement__inner">
        <p className="eyebrow" data-reveal>
          Engineered around your operation
        </p>
        <h2 className="statement__title" id="statement-title" data-reveal>
          No two facilities <span className="accent-text">run the same.</span>
        </h2>
        <p className="statement__copy" data-reveal>
          Cookie-cutter controllers force growers to adapt their rooms to the software. Hydrotronics starts with a
          proven, modular core and adapts sensors, relays, safety logic, schedules, and reporting to your exact facility.
        </p>
      </div>
      <div className="ticker" data-reveal aria-label="Platform capabilities">
        <div className="ticker__track">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
