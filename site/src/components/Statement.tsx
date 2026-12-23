const ITEMS = [
  "Climate & VPD",
  "Drag scheduling",
  "36 reports",
  "Live garden vision",
  "Time-lapse archive",
  "Alarm tracking",
  "Local-first control",
  "Verified updates",
  "Automatic rollback",
  "NFT · Ebb & flow · Drip",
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
          Precision you can audit
        </p>
        <h2 className="statement__title" id="statement-title" data-reveal>
          Built for growers who <span className="accent-text">can’t afford a drift.</span>
        </h2>
        <p className="statement__copy" data-reveal>
          Temperature, humidity, VPD and irrigation cadence decide yield and quality. Hydrotronics keeps every zone on
          target, shows exactly when it wasn’t, and records what happened, hour by hour.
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
