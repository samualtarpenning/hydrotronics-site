import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "../hooks/motion";

interface Metric {
  value: number;
  decimals?: number;
  suffix: string;
  unit: string;
  label: string;
  pair?: { value: number; suffix: string };
}

const METRICS: Metric[] = [
  { value: 840, suffix: " s", unit: "", label: "NFT film cadence, on / off", pair: { value: 30, suffix: " s" } },
  { value: 900, suffix: " s", unit: "", label: "Continuous pump safety cutoff" },
  { value: 5, suffix: " s", unit: "", label: "Relay anti-short-cycle guard" },
  { value: 6, suffix: " s", unit: "", label: "Instant undo on schedule edits" },
];

function useCountUp(target: number, run: boolean, reduced: boolean) {
  const [v, setV] = useState(reduced ? target : 0);
  useEffect(() => {
    if (!run) return;
    if (reduced) {
      setV(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const dur = 1400;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - t, 4);
      setV(target * e);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, reduced]);
  return v;
}

function MetricItem({ m, run, reduced }: { m: Metric; run: boolean; reduced: boolean }) {
  const a = useCountUp(m.value, run, reduced);
  const b = useCountUp(m.pair?.value ?? 0, run, reduced);
  return (
    <li className="metric">
      <span className="metric__value">
        {Math.round(a)}
        <small>{m.suffix.trim()}</small>
        {m.pair && (
          <>
            <span className="metric__sep">/</span>
            {Math.round(b)}
            <small>{m.pair.suffix.trim()}</small>
          </>
        )}
      </span>
      <span className="metric__label">{m.label}</span>
    </li>
  );
}

export function Irrigation() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (setRun(true), io.disconnect())),
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className="irrigation" aria-labelledby="irrigation-title">
      <video
        className="irrigation__video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="/video/facility-tracking-poster.jpg"
        aria-hidden="true"
      >
        <source src="/video/facility-tracking-mobile.mp4" type="video/mp4" media="(max-width: 767px)" />
        <source src="/video/facility-tracking.mp4" type="video/mp4" />
      </video>
      <div className="irrigation__scrim" aria-hidden="true" />
      <div className="container irrigation__inner" ref={ref}>
        <div className="irrigation__copy" data-reveal>
          <p className="eyebrow">Closed-loop irrigation</p>
          <h2 className="irrigation__title" id="irrigation-title">
            Zero blind cycles.
          </h2>
          <p className="irrigation__lede">
            Pump programs run to the second, every command is confirmed by the relay, and built-in guardrails stop a
            stuck or rapid-cycling pump before it becomes a crop problem.
          </p>
        </div>
        <ul className="metrics" data-reveal>
          {METRICS.map((m) => (
            <MetricItem key={m.label} m={m} run={run} reduced={reduced} />
          ))}
        </ul>
        <p className="irrigation__note" data-reveal>
          Defaults shown are starting baselines; every program, cutoff, and relay mapping is configured for your manifolds and crop.
        </p>
      </div>
    </section>
  );
}
