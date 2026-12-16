// The golden sand cursor: grains of dreamsand trail behind the pointer and settle out of sight.
// Loaded after the first paint (src/scripts/ui/chrome.ts). The system cursor stays as it is.
//
// - Mouse and trackpad only, never with reduced motion.
// - One 2D canvas over the page, pointer-events none, z-index var(--z-cursor).
// - Sleeps (no frames at all) when the pointer is still and the last grain has faded, when the tab
//   is hidden, and when the pointer leaves the window. Clears only the area the grains used.
// - Over links and buttons the trail is a little denser; a press throws a small ring of grains.
import { GOLD } from './env';

interface Grain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
}

const MAX = 180;
const PALETTE = [GOLD.core, GOLD.glow, GOLD.hi, GOLD.gold, GOLD.gold, GOLD.amber, GOLD.ember].map(
  ([r, g, b]) => `rgb(${r} ${g} ${b})`,
);

export function initCursor() {
  if (document.querySelector('canvas.sand-cursor')) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'sand-cursor';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return canvas.remove();

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 0;
  let h = 0;
  const resize = () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dirty = { x0: 0, y0: 0, x1: w, y1: h };
  };

  const grains: Grain[] = [];
  const pointer = { x: -100, y: -100, px: -100, py: -100, inside: false, hot: false, moved: 0 };
  // soft glow that eases after the pointer
  const glow = { x: -100, y: -100, a: 0 };
  let raf = 0;
  let last = 0;
  let dirty = { x0: 0, y0: 0, x1: 0, y1: 0 };

  function spawn(x: number, y: number, vx: number, vy: number, burst = false) {
    if (grains.length >= MAX) grains.shift();
    const max = burst ? 520 + Math.random() * 380 : 600 + Math.random() * 700;
    grains.push({
      x,
      y,
      vx,
      vy,
      life: max,
      max,
      size: 0.8 + Math.random() * (burst ? 1.8 : 1.6),
      color: PALETTE[(Math.random() * PALETTE.length) | 0],
    });
  }

  function wake() {
    if (!raf && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  function frame(now: number) {
    raf = 0;
    const dt = last ? Math.min(48, now - last) : 16;
    last = now;
    const f = dt / 16.67;

    // clear what was drawn last frame (with a margin for the glow)
    const pad = 28;
    ctx!.clearRect(dirty.x0 - pad, dirty.y0 - pad, dirty.x1 - dirty.x0 + pad * 2, dirty.y1 - dirty.y0 + pad * 2);
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;

    // glow follows the pointer, fades when it stops
    const target = pointer.inside && performance.now() - pointer.moved < 260 ? (pointer.hot ? 0.34 : 0.22) : 0;
    glow.a += (target - glow.a) * Math.min(1, 0.12 * f);
    glow.x += (pointer.x - glow.x) * Math.min(1, 0.25 * f);
    glow.y += (pointer.y - glow.y) * Math.min(1, 0.25 * f);
    if (glow.a > 0.01) {
      const r = pointer.hot ? 22 : 16;
      const g = ctx!.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, r);
      g.addColorStop(0, `rgb(255 211 110 / ${glow.a})`);
      g.addColorStop(1, 'rgb(255 166 43 / 0)');
      ctx!.globalCompositeOperation = 'source-over';
      ctx!.fillStyle = g;
      ctx!.fillRect(glow.x - r, glow.y - r, r * 2, r * 2);
      x0 = Math.min(x0, glow.x - r);
      y0 = Math.min(y0, glow.y - r);
      x1 = Math.max(x1, glow.x + r);
      y1 = Math.max(y1, glow.y + r);
    }

    ctx!.globalCompositeOperation = 'lighter';
    for (let i = grains.length - 1; i >= 0; i--) {
      const p = grains[i];
      p.life -= dt;
      if (p.life <= 0) {
        grains.splice(i, 1);
        continue;
      }
      // sand: a little gravity, air drag, a faint sideways wander
      p.vy += 0.018 * f;
      p.vx *= Math.pow(0.965, f);
      p.vy *= Math.pow(0.975, f);
      p.vx += (Math.random() - 0.5) * 0.03 * f;
      p.x += p.vx * f;
      p.y += p.vy * f;
      const k = p.life / p.max;
      ctx!.globalAlpha = Math.min(1, k * 1.6) * 0.9;
      ctx!.fillStyle = p.color;
      const s = p.size * (0.55 + 0.45 * k);
      ctx!.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      if (p.x < x0) x0 = p.x;
      if (p.y < y0) y0 = p.y;
      if (p.x > x1) x1 = p.x;
      if (p.y > y1) y1 = p.y;
    }
    ctx!.globalAlpha = 1;
    dirty = Number.isFinite(x0) ? { x0, y0, x1, y1 } : { x0: 0, y0: 0, x1: 0, y1: 0 };

    if (grains.length || glow.a > 0.01) raf = requestAnimationFrame(frame);
  }

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    pointer.px = pointer.inside ? pointer.x : event.clientX;
    pointer.py = pointer.inside ? pointer.y : event.clientY;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.inside = true;
    pointer.moved = performance.now();
    const target = event.target as Element | null;
    pointer.hot = !!target?.closest?.('a, button, [role="button"], summary, label, [data-magnet]');
    const dx = pointer.x - pointer.px;
    const dy = pointer.y - pointer.py;
    const dist = Math.hypot(dx, dy);
    const n = Math.min(pointer.hot ? 7 : 5, Math.floor(dist / (pointer.hot ? 5 : 7)) + (Math.random() < 0.35 ? 1 : 0));
    for (let i = 0; i < n; i++) {
      const t = Math.random();
      spawn(
        pointer.px + dx * t + (Math.random() - 0.5) * 3,
        pointer.py + dy * t + (Math.random() - 0.5) * 3,
        -dx * 0.03 + (Math.random() - 0.5) * 0.7,
        -dy * 0.03 + (Math.random() - 0.5) * 0.7 - 0.15,
      );
    }
    wake();
  };

  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + Math.random() * 0.3;
      const v = 1.1 + Math.random() * 1.4;
      spawn(event.clientX, event.clientY, Math.cos(a) * v, Math.sin(a) * v - 0.4, true);
    }
    wake();
  };

  const sleep = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    grains.length = 0;
    glow.a = 0;
    ctx.clearRect(0, 0, w, h);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  document.addEventListener('visibilitychange', () => document.hidden && sleep());
  window.addEventListener('pagehide', sleep);
}
