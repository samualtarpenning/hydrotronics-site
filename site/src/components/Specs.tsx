import { SPECS } from "../data/content";

export function Specs() {
  return (
    <section className="specs section" id="specs" aria-labelledby="specs-title">
      <div className="container">
        <div className="section__head section__head--split" data-reveal>
          <div>
            <p className="eyebrow">Technical specifications</p>
            <h2 className="section__title" id="specs-title">
              Engineered, not approximated.
            </h2>
          </div>
          <p className="section__lede">Platform capabilities and configurable defaults for commercial strawberry production.</p>
        </div>
        <div className="spectable" data-reveal>
          {SPECS.map((g) => (
            <div className="spectable__group" key={g.group}>
              <h3 className="spectable__groupname">{g.group}</h3>
              <dl>
                {g.rows.map(([k, v]) => (
                  <div className="spectable__row" key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
