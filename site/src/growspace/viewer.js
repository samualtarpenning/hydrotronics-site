import { GrowSpaceScene } from "./scene.js";

const ZMIN = 0.8, ZMAX = 1.9, ZSTEP = 1.22;
const STEP_MS = 6000, MOVE_S = 1.2, IDLE_RESUME = 8;
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const wrap = (a) => ((((a % 360) + 540) % 360) - 180);

export const TOUR = [
  { mode: "all", az: 34, el: 20 },
  { mode: "local", az: 18, el: 16 },
  { mode: "water", az: 46, el: 15 },
  { mode: "climate", az: 28, el: 32 },
  { mode: "night", az: 38, el: 18 },
];

export async function createGrowSpaceViewer(host, { onChange, onLost, onReady }) {
  const canvas = document.createElement("canvas");
  canvas.className = "gs3d-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const S = new GrowSpaceScene(canvas, { preserve: !!window.__manual3d });
  host.appendChild(canvas);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const manual = !!window.__manual3d;
  let st = { mode: "all", zoom: 1, touring: true };
  let tweens = {}, idle = 0, vel = 0, drag = null, raf = 0, last = 0, visible = true, pageVisible = !document.hidden, dead = false;
  let tourIndex = 0, moving = false, hoverPaused = false, userPaused = false, readySent = false;
  let stepEndsAt = 0, pauseBegan = 0;
  const tourPaused = () => hoverPaused || userPaused || !!drag || moving || !st.touring || reduced.matches || manual;
  const pauseClock = (now) => { if (!pauseBegan) pauseBegan = now; };
  const resumeClock = (now) => { if (pauseBegan) { stepEndsAt += now - pauseBegan; pauseBegan = 0; } };
  const armStepClock = (now = performance.now()) => { stepEndsAt = now + STEP_MS; pauseBegan = 0; };

  const emit = () => onChange({ ...st, canIn: st.zoom < ZMAX - 0.01, canOut: st.zoom > ZMIN + 0.01 });
  const tween = (key, from, to, dur, set) => {
    if (reduced.matches || dur <= 0) { delete tweens[key]; set(to); kick(); return; }
    tweens[key] = { from, to, dur, start: performance.now(), set }; kick();
  };
  const markUser = () => {
    idle = 0;
    if (!userPaused) { userPaused = true; st.touring = false; emit(); }
    kick();
  };
  const turnTo = (az, el, dur = MOVE_S) => {
    const a0 = S.az, e0 = S.el, da = wrap(az - a0);
    vel = 0;
    tween("cam", 0, 1, dur, (k) => { S.az = a0 + da * k; S.el = e0 + (el - e0) * k; });
  };
  const zoomTo = (z) => { st.zoom = Math.max(ZMIN, Math.min(ZMAX, z)); tween("zoom", S.zoom, st.zoom, 0.42, (v) => (S.zoom = v)); };
  const applyStep = (i, animate) => {
    const step = TOUR[i];
    tourIndex = i;
    st.mode = step.mode;
    S.setMode(step.mode);
    if (animate) { moving = true; turnTo(step.az, step.el, MOVE_S); }
    else { S.az = step.az; S.el = step.el; }
    armStepClock();
    emit();
  };

  function tick(dt, skip) {
    const nowTween = performance.now();
    for (const k of Object.keys(tweens)) {
      const w = tweens[k];
      const t = Math.min(1, (nowTween - w.start) / (w.dur * 1000));
      w.set(w.from + (w.to - w.from) * ease(t));
      if (t >= 1) {
        delete tweens[k];
        if (k === "cam") moving = false;
      }
    }
    if (!drag) {
      idle += dt;
      if (Math.abs(vel) > 0.5) { S.az += vel * dt; vel *= Math.exp(-dt * 5); } else vel = 0;
    }

    if (userPaused && idle >= IDLE_RESUME && !hoverPaused && !drag) {
      userPaused = false;
      st.touring = true;
      armStepClock();
      emit();
    }
    const now = performance.now();
    if (tourPaused()) pauseClock(now);
    else resumeClock(now);
    if (!tourPaused() && stepEndsAt && now >= stepEndsAt) {
      applyStep((tourIndex + 1) % TOUR.length, true);
    }

    S.update(dt, reduced.matches);
    if (!skip) S.render();
    if (!readySent) { readySent = true; armStepClock(); onReady?.(); }
    return !reduced.matches || !!(drag || vel || Object.keys(tweens).length || st.touring);
  }

  const running = () => visible && pageVisible && !dead;
  function loop(now) {
    raf = 0;
    if (!running()) return;
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (tick(dt) && running()) raf = requestAnimationFrame(loop);
  }
  function kick() { if (manual || !running() || raf) return; last = performance.now(); raf = requestAnimationFrame(loop); }

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || dead) return;
    S.setSize(w, h, Math.min(window.devicePixelRatio || 1, 1.5));
    S.render();
    if (!readySent) { readySent = true; armStepClock(); onReady?.(); }
  };
  const ro = new ResizeObserver(resize); ro.observe(host);
  const io = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting;
    if (visible) kick();
    else { cancelAnimationFrame(raf); raf = 0; }
  });
  io.observe(host);
  const onVis = () => {
    pageVisible = !document.hidden;
    if (pageVisible) kick();
    else { cancelAnimationFrame(raf); raf = 0; }
  };
  document.addEventListener("visibilitychange", onVis);

  const api = {
    setMode(m) {
      markUser();
      const i = Math.max(0, TOUR.findIndex((s) => s.mode === m));
      applyStep(i, true);
    },
    zoomIn() { markUser(); zoomTo(st.zoom * ZSTEP); emit(); },
    zoomOut() { markUser(); zoomTo(st.zoom / ZSTEP); emit(); },
    reset() { markUser(); st.mode = "all"; S.setMode("all"); tourIndex = 0; zoomTo(1); turnTo(TOUR[0].az, TOUR[0].el, 0.85); emit(); },
    pauseTour() { hoverPaused = true; idle = 0; },
    resumeTour() { hoverPaused = false; kick(); },
    tick,
    pose(az, el) { S.az = az; S.el = el; S.render(); },
    dragBy(dx, dy) { delete tweens.cam; vel = 0; markUser(); S.az -= dx; S.el = Math.max(8, Math.min(62, S.el + dy)); },
    hold(on) { drag = on ? { id: -1 } : null; if (on) markUser(); },
    dispose() {
      dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      host.removeEventListener("keydown", key); canvas.removeEventListener("webglcontextlost", lost);
      S.dispose(); canvas.remove();
    },
  };

  const down = (e) => { if (!e.isPrimary || e.button > 0) return; canvas.setPointerCapture(e.pointerId); delete tweens.cam; vel = 0; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; canvas.classList.add("drag"); markUser(); };
  const move = (e) => { if (!drag || e.pointerId !== drag.id) return; const k = 0.36 / Math.sqrt(S.zoom), dx = (e.clientX - drag.x) * k, dy = e.pointerType === "touch" ? 0 : (e.clientY - drag.y) * k; S.az -= dx; S.el = Math.max(8, Math.min(62, S.el + dy)); const dt = Math.max(8, e.timeStamp - drag.t) / 1000; vel = reduced.matches ? 0 : Math.max(-180, Math.min(180, vel * 0.5 + (-dx / dt) * 0.5)); Object.assign(drag, { x: e.clientX, y: e.clientY, t: e.timeStamp }); markUser(); };
  const up = (e) => { if (drag && e.pointerId === drag.id) { if (e.timeStamp - drag.t > 80) vel = 0; drag = null; canvas.classList.remove("drag"); markUser(); } };
  const wheel = (e) => { if (!e.ctrlKey) return; e.preventDefault(); markUser(); zoomTo(st.zoom * Math.exp(-e.deltaY * 0.01)); emit(); };
  const key = (e) => { const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]; if (m) { e.preventDefault(); api.dragBy(...m); } else if (e.key === "+" || e.key === "=") api.zoomIn(); else if (e.key === "-") api.zoomOut(); else if (e.key === "Home") { e.preventDefault(); api.reset(); } };
  const lost = (e) => { e.preventDefault(); dead = true; onLost(); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", wheel, { passive: false }); canvas.addEventListener("dblclick", api.reset); canvas.addEventListener("webglcontextlost", lost); host.addEventListener("keydown", key);
  applyStep(0, false);
  resize(); emit(); kick();
  if (manual) window.__v3d = api;
  return api;
}
