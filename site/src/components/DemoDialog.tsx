import { useEffect, useRef, useState, type FormEvent } from "react";

type Fields = {
  name: string;
  company: string;
  system: string;
  zones: string;
  email: string;
  notes: string;
};
type Errors = Partial<Record<keyof Fields, string>>;

const SYSTEMS = ["NFT", "Ebb & Flow", "Drip", "Mixed / Custom"];
const TAILOR = [
  "Sensors & dosing",
  "Existing relays / valves",
  "Multi-zone scheduling",
  "Custom reports & exports",
  "Live vision / time-lapse",
  "Air-gapped / remote access",
];

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Enter your name.";
  if (!f.company.trim()) e.company = "Enter your facility or company.";
  if (!f.system) e.system = "Choose an irrigation style.";
  if (!f.zones.trim()) e.zones = "Enter the number of zones.";
  else if (!/^\d+$/.test(f.zones.trim()) || Number(f.zones) < 1) e.zones = "Use a whole number, 1 or more.";
  if (!f.email.trim()) e.email = "Enter your work email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address.";
  return e;
}

export function DemoDialog({ open, scope, onClose }: { open: boolean; scope: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [fields, setFields] = useState<Fields>({ name: "", company: "", system: "", zones: "", email: "", notes: "" });
  const [tailor, setTailor] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (open) {
      setSent(false);
      setErrors({});
    }
  }, [open]);

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => {
    setFields((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => (er[k] ? { ...er, [k]: undefined } : er));
  };
  const toggle = (t: string) => setTailor((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(fields);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      ref.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    /*
     * BACKEND INTEGRATION (UI developer):
     * Replace the confirmation below with a POST to the custom-scope endpoint, e.g.
     *   await fetch("/api/custom-scope-requests", { method: "POST", headers: { "Content-Type": "application/json" },
     *     body: JSON.stringify({ ...fields, tailor, scope }) });
     * Handle network errors with a friendly inline message. Do not expose technical details.
     */
    setSent(true);
  };

  return (
    <dialog ref={ref} className="demo" onClose={onClose} aria-labelledby="demo-title" onClick={(e) => e.target === ref.current && onClose()}>
      <div className="demo__panel">
        <button className="demo__close" aria-label="Close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        {sent ? (
          <div className="demo__done" role="status">
            <div className="demo__check" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </div>
            <h2 id="demo-title">Thanks, {fields.name.trim().split(" ")[0]}.</h2>
            <p>
              Your custom scope request for {fields.company.trim()} is ready. Our engineering team will follow up at{" "}
              {fields.email.trim()} to review your rooms, hardware, and goals.
            </p>
            <p className="demo__devnote">Preview only: this form is not yet connected to a submission endpoint.</p>
            <button className="btn btn--primary" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <form className="demo__form" onSubmit={submit} noValidate>
            <p className="eyebrow">Custom build scope</p>
            <h2 id="demo-title">Scope your custom implementation.</h2>
            {scope && (
              <p className="demo__tier">
                Scoping a <strong>{scope}</strong>
              </p>
            )}
            <div className="demo__grid">
              <label className="field">
                <span>Name</span>
                <input name="name" autoComplete="name" value={fields.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} />
                {errors.name && <em id="err-name">{errors.name}</em>}
              </label>
              <label className="field">
                <span>Facility / Company</span>
                <input name="company" autoComplete="organization" value={fields.company} onChange={set("company")} aria-invalid={!!errors.company} aria-describedby={errors.company ? "err-company" : undefined} />
                {errors.company && <em id="err-company">{errors.company}</em>}
              </label>
              <fieldset className="field field--full">
                <legend>Irrigation style</legend>
                <div className="seg-choice">
                  {SYSTEMS.map((s) => (
                    <label key={s} className={fields.system === s ? "is-active" : ""}>
                      <input type="radio" name="system" value={s} checked={fields.system === s} onChange={set("system")} />
                      {s}
                    </label>
                  ))}
                </div>
                {errors.system && <em>{errors.system}</em>}
              </fieldset>
              <fieldset className="field field--full">
                <legend>
                  What should we tailor? <span className="field__hint">Select all that apply</span>
                </legend>
                <div className="chips">
                  {TAILOR.map((t) => {
                    const on = tailor.includes(t);
                    return (
                      <label key={t} className={`chip${on ? " is-active" : ""}`}>
                        <input type="checkbox" name="tailor" value={t} checked={on} onChange={() => toggle(t)} />
                        <span className="chip__mark" aria-hidden="true">
                          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            {on ? <path d="M3.5 8.5l3 3 6-6.5" /> : <path d="M8 3.5v9M3.5 8h9" />}
                          </svg>
                        </span>
                        {t}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <label className="field">
                <span>Zone count</span>
                <input name="zones" inputMode="numeric" value={fields.zones} onChange={set("zones")} aria-invalid={!!errors.zones} aria-describedby={errors.zones ? "err-zones" : undefined} />
                {errors.zones && <em id="err-zones">{errors.zones}</em>}
              </label>
              <label className="field">
                <span>Work email</span>
                <input name="email" type="email" autoComplete="email" value={fields.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} />
                {errors.email && <em id="err-email">{errors.email}</em>}
              </label>
              <label className="field field--full">
                <span>Project notes</span>
                <textarea name="notes" rows={3} value={fields.notes} onChange={set("notes")} placeholder="Tell us about your rooms, existing equipment, crops, and what you want automated." />
              </label>
            </div>
            <div className="demo__actions">
              <button type="button" className="btn btn--ghost" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Request Custom Scope
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
