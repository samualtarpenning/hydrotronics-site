import { useState } from "react";
import { REPORT_SUITES } from "../data/content";

export function ReportsGrid() {
  const [open, setOpen] = useState<string | null>("environment");
  return (
    <section className="reports section" id="reports" aria-labelledby="reports-title">
      <div className="container">
        <div className="section__head section__head--split" data-reveal>
          <div>
            <p className="eyebrow">Commercial intelligence</p>
            <h2 className="section__title" id="reports-title">
              36 reports. Six suites. One record.
            </h2>
          </div>
          <p className="section__lede">
            From daily climate summaries to harvest correlation and disease-risk indicators, every report is built from
            the same hourly record and exports to CSV or PDF.
          </p>
        </div>

        <div className="bento" data-reveal>
          {REPORT_SUITES.map((s) => {
            const isOpen = open === s.id;
            return (
              <article key={s.id} className={`bento__card bento__card--${s.id}${isOpen ? " is-open" : ""}`}>
                <button
                  className="bento__toggle"
                  aria-expanded={isOpen}
                  aria-controls={`suite-${s.id}`}
                  onClick={() => setOpen(isOpen ? null : s.id)}
                >
                  <span className="bento__code mono">{s.code}</span>
                  <span className="bento__name">{s.name}</span>
                  <span className="bento__count mono">{String(s.reports.length).padStart(2, "0")} reports</span>
                  <span className="bento__icon" aria-hidden="true" />
                </button>
                <p className="bento__blurb">{s.blurb}</p>
                <div className="bento__list" id={`suite-${s.id}`}>
                  <ol>
                    {s.reports.map((r) => (
                      <li key={r.id}>
                        <span className="mono bento__rid">{r.id}</span>
                        <span>{r.name}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
