import { GrowSpaceScene } from "./scene.js";
const ZMIN = 0.8, ZMAX = 1.9, ZSTEP = 1.22, SPIN = 5.5, IDLE = 3.5;
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const wrap = (a) => ((((a % 360) + 540) % 360) - 180);

export async function createGrowSpaceViewer(host, { onChange, onLost }) {
  const canvas = document.createElement("canvas");
  canvas.className = "gs3d-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const S = new GrowSpaceScene(canvas, { preserve: !!window.__manual3d });
  host.appendChild(canvas);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const manual = !!window.__manual3d;
  let st = { mode: "all", zoom: 1 };
  let tweens = {}, idle = IDLE, spin = 1, vel = 0, drag = null, raf = 0, last = 0, visible = true, dead = false, dir = 1;

  const emit = () => onChange({ ...st, canIn: st.zoom < ZMAX - 0.01, canOut: st.zoom > ZMIN + 0.01 });
  const tween = (key, from, to, dur, set) => {
    if (reduced.matches || dur <= 0) { delete tweens[key]; set(to); kick(); return; }
    tweens[key] = { from, to, dur, t: 0, set }; kick();
  };
  const touch = () => { idle = 0; kick(); };

  function tick(dt, skip) {
    for (const k of Object.keys(tweens)) {
      const w = tweens[k]; w.t = Math.min(1, w.t + dt / w.dur); w.set(w.from + (w.to - w.from) * ease(w.t));
      if (w.t >= 1) delete tweens[k];
    }
    if (!drag) {
      idle += dt;
      if (Math.abs(vel) > 0.5) { S.az += vel * dt; vel *= Math.exp(-dt * 5); } else vel = 0;
    }
    const want = !reduced.matches && !drag && idle >= IDLE ? 1 : 0;
    spin += (want - spin) * (1 - Math.exp(-dt * (want ? 1.0 : 8)));
    if (spin > 0.002) {
      // Gentle architectural sway in front of the cutaway room (-54 deg to +18 deg)
      const off = wrap(S.az);
      if (off > 52) dir = -1;
      if (off < 8) dir = 1;
      S.az += dir * SPIN * spin * dt;
    }
    S.update(dt, reduced.matches);
    if (!skip) S.render();
    return !reduced.matches || !!(drag || vel || Object.keys(tweens).length);
  }

  function loop(now) { raf = 0; if (dead) return; const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; if (tick(dt) && visible) raf = requestAnimationFrame(loop); }
  function kick() { if (manual || dead || raf) return; last = performance.now(); raf = requestAnimationFrame(loop); }

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h || dead) return;
    S.setSize(w, h, Math.min(window.devicePixelRatio || 1, 2));
    S.render();
  };
  const ro = new ResizeObserver(resize); ro.observe(host);
  const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) kick(); }); io.observe(host);

  const turnTo = (az, el, dur = 0.85) => { const a0 = S.az, e0 = S.el, da = wrap(az - a0); vel = 0; tween("cam", 0, 1, dur, (k) => { S.az = a0 + da * k; S.el = e0 + (el - e0) * k; }); };
  const zoomTo = (z) => { st.zoom = Math.max(ZMIN, Math.min(ZMAX, z)); tween("zoom", S.zoom, st.zoom, 0.42, (v) => (S.zoom = v)); };

  const api = {
    setMode(m) { touch(); st.mode = m; S.setMode(m); emit(); },
    zoomIn() { touch(); zoomTo(st.zoom * ZSTEP); emit(); },
    zoomOut() { touch(); zoomTo(st.zoom / ZSTEP); emit(); },
    reset() { touch(); st.mode = "all"; S.setMode("all"); zoomTo(1); turnTo(30, 22); emit(); },
    tick,
    pose(az, el) { S.az = az; S.el = el; S.render(); },
    dragBy(dx, dy) { delete tweens.cam; vel = 0; touch(); S.az -= dx; S.el = Math.max(8, Math.min(62, S.el + dy)); },
    hold(on) { drag = on ? { id: -1 } : null; touch(); },
    dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); host.removeEventListener("keydown", key); canvas.removeEventListener("webglcontextlost", lost); S.dispose(); canvas.remove(); },
  };

  const down = (e) => { if (!e.isPrimary || e.button > 0) return; canvas.setPointerCapture(e.pointerId); delete tweens.cam; vel = 0; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp }; canvas.classList.add("drag"); touch(); };
  const move = (e) => { if (!drag || e.pointerId !== drag.id) return; const k = 0.36 / Math.sqrt(S.zoom), dx = (e.clientX - drag.x) * k, dy = e.pointerType === "touch" ? 0 : (e.clientY - drag.y) * k; S.az -= dx; S.el = Math.max(8, Math.min(62, S.el + dy)); const dt = Math.max(8, e.timeStamp - drag.t) / 1000; vel = reduced.matches ? 0 : Math.max(-180, Math.min(180, vel * 0.5 + (-dx / dt) * 0.5)); Object.assign(drag, { x: e.clientX, y: e.clientY, t: e.timeStamp }); touch(); };
  const up = (e) => { if (drag && e.pointerId === drag.id) { if (e.timeStamp - drag.t > 80) vel = 0; drag = null; canvas.classList.remove("drag"); touch(); } };
  const wheel = (e) => { if (!e.ctrlKey) return; e.preventDefault(); touch(); zoomTo(st.zoom * Math.exp(-e.deltaY * 0.01)); emit(); };
  const key = (e) => { const m = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key]; if (m) { e.preventDefault(); api.dragBy(...m); } else if (e.key === "+" || e.key === "=") api.zoomIn(); else if (e.key === "-") api.zoomOut(); else if (e.key === "Home") { e.preventDefault(); api.reset(); } };
  const lost = (e) => { e.preventDefault(); dead = true; onLost(); };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("wheel", wheel, { passive: false }); canvas.addEventListener("dblclick", api.reset); canvas.addEventListener("webglcontextlost", lost); host.addEventListener("keydown", key);
  resize(); emit(); kick();
  if (manual) window.__v3d = api;
  return api;
}