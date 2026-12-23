import { useState } from "react";
import { REPORT_SUITES } from "../data/content";

const FLOW = [
  { n: "01", stage: "Capture", body: "Sensors, relay confirmations, alarms & twice-daily stills" },
  { n: "02", stage: "Store", body: "Local-first structured record with full timestamps & coverage" },
  { n: "03", stage: "Analyze", body: "Target bands, adherence, correlations & risk windows" },
  { n: "04", stage: "Act", body: "Alerts, PDF/CSV audit packs, scheduled reports & API hooks" },
];

const USES = [
  { tag: "Crop quality", title: "Catch drift & disease risk early", body: "Track VPD, Botrytis wetness hours, powdery mildew windows, and tipburn indicators before visible damage hits; spot sensor drift across rooms.", refs: "R06 · R30–R33" },
  { tag: "Yield & recipes", title: "Tie environment to harvest weight", body: "Compare air climate, photoperiod, DLI, pH, EC, and irrigation cadence directly against crop-cycle and harvest logs to repeat your best runs.", refs: "R08 · R24–R29" },
  { tag: "Compliance & buyers", title: "Ship audit-ready proof on schedule", body: "Generate timestamped CSV and PDF packs showing data coverage, stage compliance, and alarm response times — delivered automatically for buyers or audits.", refs: "R03 · R18 · R36" },
  { tag: "Operations & wear", title: "Cut waste & predict maintenance", body: "Audit planned-vs-actual schedule adherence, relay switching counts, pump event logs, and per-device energy estimates to fix faults before downtime.", refs: "R11–R17 · R34" },
  { tag: "Benchmarking", title: "Compare zones, rooms & seasons", body: "Overlay multiple zones or past cycles side by side and tie archived morning/evening camera stills directly to the exact conditions that day.", refs: "R01–R05 · R35" },
  { tag: "Ownership & APIs", title: "Pipe raw data into your own tools", body: "Keep 100% local ownership with configurable retention, clean CSV exports, and custom API or webhook hooks for BI dashboards, ERPs, spreadsheets, or alerts.", refs: "Custom integration" },
];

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
            Every suite adapts to your sensors, stage targets, and buyer or compliance export templates — all built from
            the same hourly record.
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
                <p className="bento__use">
                  <span className="mono">Use it to</span>
                  {s.use}
                </p>
              </article>
            );
          })}
        </div>

        <div className="datauses" id="data" aria-labelledby="datauses-title">
          <div className="datauses__head" data-reveal>
            <p className="eyebrow">From logs to leverage</p>
            <h3 className="datauses__title" id="datauses-title">
              Put every reading to work.
            </h3>
            <p className="datauses__lede">
              Every sensor reading, relay event, alarm, and camera still lands in one structured hourly record you own —
              ready to turn into better crop decisions, cleaner audits, and custom integrations.
            </p>
          </div>

          <ol className="dataflow" data-reveal aria-label="How facility data moves from capture to action">
            {FLOW.map((f) => (
              <li key={f.n} className="dataflow__step">
                <span className="dataflow__stage mono">
                  <b>{f.n}</b> {f.stage}
                </span>
                <p className="dataflow__body">{f.body}</p>
              </li>
            ))}
          </ol>

          <div className="datauses__grid">
            {USES.map((u, i) => (
              <article key={u.tag} className="datacard" data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
                <span className="datacard__tag mono">{u.tag}</span>
                <h4 className="datacard__title">{u.title}</h4>
                <p className="datacard__body">{u.body}</p>
                <p className="datacard__refs mono">
                  <span>Reports</span>
                  {u.refs}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
