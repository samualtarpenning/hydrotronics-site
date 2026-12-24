import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { usePrefersReducedMotion } from "../hooks/motion";

const DURATION = 86.5;

const CHAPTERS = [
  { n: "01", label: "Sensors", start: 4.45, desc: "Sensors in every room send readings to the On-Site Hub, right in your facility." },
  { n: "02", label: "Always On", start: 21.9, desc: "Lights, pumps, fans and exhaust follow your schedule, even if the internet goes out." },
  { n: "03", label: "Schedules", start: 38.5, desc: "Drag and drop to set schedules, and get a warning if two rules overlap." },
  { n: "04", label: "Cameras & Alerts", start: 52.9, desc: "See every room live, with alerts sorted by priority and notes for the next shift." },
  { n: "05", label: "Reports & Growth", start: 66.6, desc: "Hourly readings become clear reports, from one room to multiple locations." },
];

const fmt = (s: number) => {
  const v = Math.max(0, Math.min(DURATION, s));
  const m = Math.floor(v / 60);
  const r = Math.floor(v % 60);
  return m + ":" + String(r).padStart(2, "0");
};
const TOTAL = fmt(Math.floor(DURATION));

const chapterAt = (t: number) => {
  let idx = -1;
  CHAPTERS.forEach((c, i) => {
    if (t >= c.start - 0.05) idx = i;
  });
  return idx;
};

export function SystemExplainer() {
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
  const [cc, setCc] = useState(false);
  const [caption, setCaption] = useState("");

  // Autoplay muted only when motion is allowed and the frame is on screen; pause when it scrolls away.
  useEffect(() => {
    const v = video.current;
    const f = frame.current;
    if (!v || !f) return;
    if (reduced) {
      v.pause();
      return;
    }
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!userPaused.current) v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.35 },
    );
    io.observe(f);
    return () => io.disconnect();
  }, [reduced]);

  // Captions: keep the native text track "hidden" (never "showing") so the browser loads the cues and fires
  // cuechange without drawing ::cue overlays on top of the video. The active cue text is mirrored into a
  // dedicated caption strip between the video and the control bar, shown only while CC is on.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const tracks = v.textTracks;
    const bound = new Set<TextTrack>();
    const readActive = () => {
      const parts: string[] = [];
      for (let i = 0; i < tracks.length; i++) {
        const tr = tracks[i];
        if (tr.kind !== "captions" && tr.kind !== "subtitles") continue;
        const cues = tr.activeCues;
        if (!cues) continue;
        for (let j = 0; j < cues.length; j++) {
          const text = (cues[j] as VTTCue).text.replace(/<[^>]*>/g, "").trim();
          if (text) parts.push(text);
        }
      }
      const next = parts.join("\n");
      setCaption((prev) => (prev === next ? prev : next));
    };
    const apply = () => {
      for (let i = 0; i < tracks.length; i++) {
        const tr = tracks[i];
        if (tr.mode !== "hidden") tr.mode = "hidden";
        if (!bound.has(tr)) {
          bound.add(tr);
          tr.addEventListener("cuechange", readActive);
        }
      }
      readActive();
    };
    apply();
    tracks.addEventListener?.("addtrack", apply);
    v.addEventListener("loadedmetadata", apply);
    v.addEventListener("timeupdate", readActive);
    v.addEventListener("seeked", readActive);
    return () => {
      tracks.removeEventListener?.("addtrack", apply);
      v.removeEventListener("loadedmetadata", apply);
      v.removeEventListener("timeupdate", readActive);
      v.removeEventListener("seeked", readActive);
      bound.forEach((tr) => tr.removeEventListener("cuechange", readActive));
    };
  }, []);

  const toggle = useCallback(() => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      setStarted(true);
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  }, []);

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    const next = !muted;
    v.muted = next;
    setMuted(next);
    if (!next && v.paused) {
      userPaused.current = false;
      setStarted(true);
      v.play().catch(() => {});
    }
  };

  const seek = (t: number, play = true) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(DURATION - 0.05, t));
    setTime(v.currentTime);
    if (play) {
      userPaused.current = false;
      setStarted(true);
      v.play().catch(() => {});
    }
  };

  const seekFromPointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = track.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * DURATION, !video.current?.paused || started);
  };

  const fullscreen = () => {
    const f = frame.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (f?.requestFullscreen) {
      f.requestFullscreen().catch(() => {});
    } else if (f?.webkitRequestFullscreen) {
      f.webkitRequestFullscreen();
    } else if (v?.webkitEnterFullscreen) {
      v.webkitEnterFullscreen();
    }
  };

  const active = chapterAt(time);
  const pct = (time / DURATION) * 100;
  const showPosterPlay = !playing && (reduced ? !started : time === 0 && !started);

  return (
    <section className="explainer section" id="platform" aria-labelledby="explainer-title">
      <div className="container">
        <div className="section__head" data-reveal>
          <p className="eyebrow">How it works</p>
          <h2 className="section__title" id="explainer-title">
            How one system watches, runs, and grows with your facility.
          </h2>
          <p className="section__lede">
            A short, narrated walkthrough of how a custom Hydrotronics setup collects readings, runs your rooms on its own, sets
            schedules, and grows from one room to several locations.
          </p>
        </div>

        <div className="explainer__frame" ref={frame} data-reveal>
          <video
            ref={video}
            className="explainer__video"
            poster="/video/system-explainer-poster.jpg"
            playsInline
            muted={muted}
            loop
            preload="metadata"
            aria-label="Narrated animated walkthrough of how Hydrotronics watches, runs, schedules and reports across a commercial grow facility"
            onClick={toggle}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onSeeked={(e) => setTime(e.currentTarget.currentTime)}
          >
            <source src="/video/system-explainer.webm" type="video/webm" media="(min-width: 769px)" />
            <source src="/video/system-explainer.mp4" type="video/mp4" media="(min-width: 769px)" />
            <source src="/video/system-explainer-mobile.mp4" type="video/mp4" />
            <track
              kind="captions"
              src="/video/system-explainer.vtt"
              srcLang="en"
              label="English"
              ref={(el) => {
                if (el?.track && el.track.mode !== "hidden") el.track.mode = "hidden";
              }}
            />
          </video>

          {showPosterPlay && (
            <button className="explainer__bigplay" onClick={toggle} aria-label="Play the walkthrough">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13l10.5-6.5z" />
              </svg>
            </button>
          )}

          {cc && (
            <div className="explainer__captions">
              <p className="explainer__caption" aria-live="off">{caption}</p>
            </div>
          )}

          <div className="explainer__controls">
            <button className="explainer__btn" onClick={toggle} aria-label={playing ? "Pause walkthrough" : "Play walkthrough"}>
              {playing ? (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.5v13l10.5-6.5z" />
                </svg>
              )}
            </button>

            <div
              className="explainer__track"
              ref={track}
              role="slider"
              tabIndex={0}
              aria-label="Walkthrough position"
              aria-valuemin={0}
              aria-valuemax={Math.round(DURATION)}
              aria-valuenow={Math.round(time)}
              aria-valuetext={fmt(time) + " of " + TOTAL + (active >= 0 ? ", " + CHAPTERS[active].label : ", Intro")}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                seekFromPointer(e);
              }}
              onPointerMove={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) seekFromPointer(e);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") { e.preventDefault(); seek(time + 2, false); }
                if (e.key === "ArrowLeft") { e.preventDefault(); seek(time - 2, false); }
                if (e.key === "Home") { e.preventDefault(); seek(0, false); }
                if (e.key === "End") { e.preventDefault(); seek(DURATION - 0.1, false); }
              }}
            >
              <span className="explainer__rail" aria-hidden="true">
                <span className="explainer__fill" style={{ width: pct + "%" }} />
                {CHAPTERS.map((c) => (
                  <span key={c.n} className="explainer__notch" style={{ left: (c.start / DURATION) * 100 + "%" }} />
                ))}
                <span className="explainer__knob" style={{ left: pct + "%" }} />
              </span>
            </div>

            <span className="explainer__time mono">
              {fmt(time)} <span>/ {TOTAL}</span>
            </span>

            {muted && playing && (
              <button className="explainer__soundhint" onClick={toggleSound}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                  <path d="M4 9v6h4l5 4V5L8 9H4z" />
                  <path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <span>Turn on voiceover</span>
              </button>
            )}

            <button
              className={"explainer__btn explainer__sound" + (!muted ? " is-on" : "")}
              onClick={toggleSound}
              aria-pressed={!muted}
              aria-label={muted ? "Turn on voiceover sound" : "Mute voiceover"}
              title={muted ? "Turn on voiceover" : "Mute voiceover"}
            >
              {muted ? (
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
                  <path d="M4 9v6h4l5 4V5L8 9H4z" />
                  <path d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true">
                  <path d="M4 9v6h4l5 4V5L8 9H4z" />
                  <path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              )}
            </button>

            <button
              className={"explainer__btn explainer__cc" + (cc ? " is-on" : "")}
              onClick={() => setCc((c) => !c)}
              aria-pressed={cc}
              aria-label={cc ? "Turn off captions" : "Turn on captions"}
              title="Captions"
            >
              CC
            </button>

            <button className="explainer__btn" onClick={fullscreen} aria-label="Toggle fullscreen">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
            </button>
          </div>
        </div>

        <div className="explainer__chapters" role="group" aria-label="Walkthrough chapters" data-reveal>
          {CHAPTERS.map((c, i) => (
            <button
              key={c.n}
              className={"echap" + (active === i ? " is-active" : "")}
              aria-current={active === i ? "true" : undefined}
              onClick={() => seek(c.start)}
            >
              <span className="echap__n mono">{c.n}</span>
              <span className="echap__label">{c.label}</span>
            </button>
          ))}
        </div>
        <p className="explainer__desc" aria-live="polite">
          {active >= 0 ? CHAPTERS[active].desc : "Intro · How Hydrotronics takes care of your grow space."}
        </p>
        <p className="explainer__note mono">Example walkthrough with voiceover · Report screens show sample data.</p>
      </div>
    </section>
  );
}
