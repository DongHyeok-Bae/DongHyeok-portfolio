/*
 * HyperFrames film kit: seekable GSAP helpers for the portfolio films.
 * Source of truth lives in motion-films/_kit/. `node motion-films/_kit/sync.mjs <film>` copies it to
 * <film>/assets/kit/kit.js. Load it after gsap in the film's index.html <head>:
 *   <script src="assets/kit/gsap.min.js"></script>
 *   <script src="assets/kit/kit.js"></script>
 *
 * Every helper takes the scene's paused timeline first and an absolute time `at` (seconds, local to
 * the scene), adds tweens, and returns the time its motion ends. Nothing here reads the clock, uses
 * timers, rAF or unseeded randomness, or loops forever: any frame renders on its own (render contract).
 *
 * The first tween a helper puts on an element property applies its start state at build time
 * (frame 0 is correct); later tweens on the same property do not, so seeking back and forth stays
 * consistent. Elements made by helpers (sparks, grains, split characters) are created once, at build.
 */
(function () {
  'use strict';

  const seen = new WeakMap();
  /** true if none of these props was tweened by the kit before on this element */
  function firstTouch(el, props) {
    let set = seen.get(el);
    if (!set) seen.set(el, (set = new Set()));
    const fresh = props.every((p) => !set.has(p));
    props.forEach((p) => set.add(p));
    return fresh;
  }
  function one(target) {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) throw new Error('[kit] element not found: ' + target);
    return el;
  }
  /** fromTo that only applies its start state at build time when it is the first on these props. */
  function ft(tl, el, from, to, at) {
    const props = Object.keys(to).filter((k) => !['duration', 'ease', 'delay', 'stagger', 'onUpdate'].includes(k));
    to.immediateRender = firstTouch(el, props);
    tl.fromTo(el, from, to, at);
    return at + (to.duration || 0);
  }

  /** mulberry32: seeded PRNG in [0, 1). Same seed → same film. */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const lerp = (r, [a, b]) => a + (b - a) * r;

  /* ───────────────────────── camera and devices ───────────────────────── */

  /**
   * Camera move on a .kit-cam wrapper (or any wrapper): eased both ways.
   * opts: { at=0, duration=1.6, from={scale:1.06}, to={scale:1}, ease='power2.inOut' }
   */
  function push(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, duration = 1.6, from = { scale: 1.06 }, to = { scale: 1 }, ease = 'power2.inOut' } = opts;
    return ft(tl, el, { ...from }, { ...to, duration, ease }, at);
  }

  const OFFSETS = {
    bottom: (d) => ({ y: d, x: 0 }),
    top: (d) => ({ y: -d, x: 0 }),
    left: (d) => ({ x: -d, y: 0 }),
    right: (d) => ({ x: d, y: 0 }),
  };

  /**
   * A device (phone or laptop) arrives: travels in on a long ease-out, a small tilt settles, the
   * blur clears early. opts: { at=0, from='bottom', distance=520, duration=1.25, tilt=10, blur=10, fade=true }
   * For a film's first shot use a shorter distance with fade:false, blur:0, so frame 0 already
   * shows the device (frame 0 is the poster and the loop seam).
   */
  function deviceIn(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, from = 'bottom', distance = 520, duration = 1.25, tilt = 10, blur = 10, fade = true } = opts;
    el.setAttribute('data-layout-allow-overflow', '');
    const off = OFFSETS[from](distance);
    const vertical = from === 'bottom' || from === 'top';
    const rot = vertical ? { rotationX: from === 'bottom' ? tilt : -tilt } : { rotationY: from === 'right' ? -tilt : tilt };
    const rest = vertical ? { rotationX: 0 } : { rotationY: 0 };
    ft(tl, el, { ...off, ...rot, transformPerspective: 2400 }, { x: 0, y: 0, ...rest, transformPerspective: 2400, duration, ease: 'expo.out' }, at);
    if (fade) ft(tl, el, { opacity: 0 }, { opacity: 1, duration: Math.min(0.45, duration * 0.4), ease: 'power2.out' }, at);
    if (blur) ft(tl, el, { filter: `blur(${blur}px)` }, { filter: 'blur(0px)', duration: duration * 0.45, ease: 'power3.out' }, at);
    return at + duration;
  }

  /** A device leaves in one accelerating move. opts: { at, to='bottom', distance=520, duration=0.6 } */
  function deviceOut(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, to = 'bottom', distance = 520, duration = 0.6 } = opts;
    const off = OFFSETS[to](distance);
    ft(tl, el, { x: 0, y: 0 }, { ...off, duration, ease: 'power3.in' }, at);
    ft(tl, el, { opacity: 1 }, { opacity: 0, duration: duration * 0.6, ease: 'power2.in' }, at + duration * 0.4);
    return at + duration;
  }

  /**
   * Swap app screens inside a device. Both are .kit-screen layers in the same screen; `to` should
   * come later in the markup (it paints on top).
   * opts: { at, duration=0.6, dir='left'|'right'|'up'|'fade' }
   *   left/right: push navigation (the new screen slides over, the old one drifts and dims)
   *   up: a sheet rising; fade: blur swap on one stage
   */
  function screenSwap(tl, from, to, opts = {}) {
    const a = one(from);
    const b = one(to);
    const { at = 0, duration = 0.6, dir = 'left' } = opts;
    a.setAttribute('data-layout-allow-overflow', '');
    b.setAttribute('data-layout-allow-overflow', '');
    if (dir === 'fade') {
      ft(tl, b, { opacity: 0, filter: 'blur(8px)' }, { opacity: 1, filter: 'blur(0px)', duration: Math.min(duration, 0.35), ease: 'power2.out' }, at);
      ft(tl, a, { opacity: 1 }, { opacity: 0, duration: Math.min(duration, 0.25), ease: 'power2.in' }, at);
      return at + duration;
    }
    const axis = dir === 'up' ? 'yPercent' : 'xPercent';
    const sign = dir === 'right' ? -1 : 1;
    ft(tl, b, { [axis]: 100 * sign }, { [axis]: 0, duration, ease: 'power3.inOut' }, at);
    ft(tl, a, { [axis]: 0 }, { [axis]: -28 * sign, duration, ease: 'power3.inOut' }, at);
    ft(tl, a, { opacity: 1 }, { opacity: 0.35, duration, ease: 'power2.inOut' }, at);
    return at + duration;
  }

  /** Make a screen layer visible from the start (or hide one) without motion. */
  function show(tl, target, at = 0, visible = true) {
    const el = one(target);
    tl.set(el, { opacity: visible ? 1 : 0, immediateRender: firstTouch(el, ['opacity']) }, at);
    return at;
  }

  /**
   * Scroll a tall screenshot (.kit-shot) inside its screen. y in px (negative scrolls down) or a
   * string like '-40%'. opts: { at, duration=1.2, y, ease='power2.inOut' }
   */
  function scroll(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, duration = 1.2, y = -200, ease = 'power2.inOut' } = opts;
    const key = typeof y === 'string' && y.endsWith('%') ? 'yPercent' : 'y';
    const val = key === 'yPercent' ? parseFloat(y) : y;
    return ft(tl, el, { [key]: 0 }, { [key]: val, duration, ease }, at);
  }

  /* ───────────────────────── overlays ───────────────────────── */

  /**
   * Gold highlight ring around a UI element (.kit-ring placed in % of the shot). The outline draws
   * around from the top, the inside glows faintly, it holds, then leaves.
   * opts: { at, draw=0.6, hold=0.9, out=0.3, from=0 (start angle in deg), stay=false }
   */
  function ring(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, draw = 0.6, hold = 0.9, out = 0.3, from = 0, stay = false } = opts;
    if (!el.querySelector('.kit-ring__sweep')) {
      el.innerHTML =
        '<div class="kit-ring__glow"></div>' +
        '<div class="kit-ring__sweep"><div class="kit-ring__under"></div><div class="kit-ring__stroke"></div></div>';
    }
    const sweep = el.querySelector('.kit-ring__sweep');
    const glow = el.querySelector('.kit-ring__glow');
    sweep.style.setProperty('--from', from + 'deg');
    ft(tl, el, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'none' }, at);
    ft(tl, sweep, { '--sweep': 0 }, { '--sweep': 360, duration: draw, ease: 'power2.inOut' }, at);
    ft(tl, glow, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' }, at + draw * 0.7);
    if (stay) return at + draw;
    const leave = at + draw + hold;
    ft(tl, el, { opacity: 1 }, { opacity: 0, duration: out, ease: 'power2.in' }, leave);
    return leave + out;
  }

  /**
   * Tap: a gold point settles onto the spot (.kit-tap placed in % of the shot), presses, lifts.
   * opts: { at, settle=0.3, hold=0.35, out=0.25 } → returns the press time (when the UI reacts).
   */
  function tap(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, settle = 0.3, hold = 0.35, out = 0.25 } = opts;
    ft(tl, el, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: settle, ease: 'power3.out' }, at);
    const press = at + settle;
    ft(tl, el, { scale: 1 }, { scale: 0.78, duration: 0.09, ease: 'power2.in' }, press);
    ft(tl, el, { scale: 0.78 }, { scale: 1, duration: 0.22, ease: 'power3.out' }, press + 0.09);
    ft(tl, el, { opacity: 1 }, { opacity: 0, duration: out, ease: 'power2.in' }, press + 0.09 + hold);
    return press;
  }

  /**
   * Sand-grain sparkle: a few 4-point glints twinkle inside a .kit-sparkles box.
   * opts: { at, count=6, seed=1, life=0.8, spread=0.9 (s over which they start), size=[16,34] }
   */
  function sparkle(tl, target, opts = {}) {
    const box = one(target);
    const { at = 0, count = 6, seed = 1, life = 0.8, spread = 0.9, size = [16, 34] } = opts;
    const r = rng(seed);
    let end = at;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i');
      s.className = 'kit-spark';
      s.style.left = (r() * 100).toFixed(2) + '%';
      s.style.top = (r() * 100).toFixed(2) + '%';
      s.style.setProperty('--s', lerp(r(), size).toFixed(1) + 'px');
      box.appendChild(s);
      const t = at + (spread * i) / Math.max(1, count - 1) + r() * 0.08;
      const spin = 30 + r() * 40;
      ft(tl, s, { scale: 0, rotation: -spin, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: life * 0.45, ease: 'power2.out' }, t);
      ft(tl, s, { scale: 1, rotation: 0, opacity: 1 }, { scale: 0.2, rotation: spin, opacity: 0, duration: life * 0.55, ease: 'power2.in' }, t + life * 0.45);
      end = Math.max(end, t + life);
    }
    return end;
  }

  /**
   * Ambient dreamsand grains drifting up through the whole scene, at constant speed, with a soft
   * twinkle. Fill a .kit-dust layer once per scene.
   * opts: { duration (scene length, required), count=40, seed=3, rise=[40,140] px, size=[1.6,3.6], alpha=[0.18,0.7] }
   */
  function dust(tl, target, opts = {}) {
    const box = one(target);
    const { duration, count = 40, seed = 3, rise = [40, 140], size = [1.6, 3.6], alpha = [0.18, 0.7] } = opts;
    if (!duration) throw new Error('[kit] dust needs { duration }');
    const r = rng(seed);
    for (let i = 0; i < count; i++) {
      const g = document.createElement('i');
      const px = lerp(r(), size);
      g.style.left = (r() * 100).toFixed(2) + '%';
      g.style.top = (r() * 100).toFixed(2) + '%';
      g.style.width = g.style.height = px.toFixed(2) + 'px';
      box.appendChild(g);
      const a = lerp(r(), alpha);
      ft(tl, g, { y: 0, x: 0 }, { y: -lerp(r(), rise), x: (r() - 0.5) * 40, duration, ease: 'none' }, 0);
      const cycle = 1.2 + r() * 1.6;
      const repeat = Math.max(0, Math.floor(duration / cycle) - 1);
      ft(tl, g, { opacity: a * 0.25 }, { opacity: a, duration: cycle / 2, ease: 'sine.inOut', yoyo: true, repeat: repeat * 2 + 1 }, r() * 0.6);
    }
    return duration;
  }

  /* ───────────────────────── steps and numbers ───────────────────────── */

  /**
   * Step indicator: lights step i at times[i] (gold dot, gold number, the track fills to it).
   * Steps before the current one stay lit but quieter. opts: { duration=0.5 }
   */
  function steps(tl, target, times, opts = {}) {
    const box = one(target);
    const { duration = 0.5 } = opts;
    const items = Array.from(box.querySelectorAll('.kit-step'));
    const fill = box.querySelector('.kit-steps__fill');
    const vertical = box.classList.contains('kit-steps--vertical');
    const scaleKey = vertical ? 'scaleY' : 'scaleX';
    const n = items.length;
    const OFF = 'inset 0 0 0 2px rgba(143,156,203,1), 0 0 0px 0px rgba(255,194,61,0)';
    const ON = 'inset 0 0 0 2px rgba(255,194,61,1), 0 0 18px 3px rgba(255,194,61,0.55)';
    const DONE = 'inset 0 0 0 2px rgba(184,134,46,1), 0 0 0px 0px rgba(255,194,61,0)';
    if (fill) tl.set(fill, { [scaleKey]: 0, immediateRender: firstTouch(fill, [scaleKey]) }, 0);
    items.forEach((it) => {
      const dot = it.querySelector('.kit-step__dot');
      const num = it.querySelector('.kit-step__n');
      tl.set(dot, { boxShadow: OFF, backgroundColor: '#071235', scale: 1, immediateRender: firstTouch(dot, ['boxShadow', 'backgroundColor', 'scale']) }, 0);
      if (num) tl.set(num, { color: '#8f9ccb', immediateRender: firstTouch(num, ['color']) }, 0);
    });
    let end = 0;
    times.forEach((t, i) => {
      const it = items[i];
      if (!it) return;
      const dot = it.querySelector('.kit-step__dot');
      const num = it.querySelector('.kit-step__n');
      tl.to(dot, { boxShadow: ON, backgroundColor: '#ffc23d', duration: duration * 0.6, ease: 'power2.out' }, t);
      tl.to(dot, { keyframes: [{ scale: 1.35, duration: duration * 0.35, ease: 'power3.out' }, { scale: 1, duration: duration * 0.65, ease: 'power2.inOut' }] }, t);
      if (num) tl.to(num, { color: '#ffd36e', duration: duration * 0.6, ease: 'power2.out' }, t);
      if (fill && n > 1) tl.to(fill, { [scaleKey]: i / (n - 1), duration, ease: 'power2.inOut' }, t);
      if (i > 0) {
        const prev = items[i - 1];
        tl.to(prev.querySelector('.kit-step__dot'), { boxShadow: DONE, backgroundColor: '#b8862e', duration: duration * 0.6, ease: 'power2.out' }, t);
        const pn = prev.querySelector('.kit-step__n');
        if (pn) tl.to(pn, { color: '#c3cef0', duration: duration * 0.6, ease: 'power2.out' }, t);
      }
      end = t + duration;
    });
    return end;
  }

  /** Split an element's text into .kit-char spans once; returns the spans. */
  function split(target) {
    const el = one(target);
    if (el.dataset.kitSplit) return Array.from(el.querySelectorAll('.kit-char'));
    const text = el.textContent;
    el.textContent = '';
    const spans = Array.from(text).map((ch) => {
      const s = document.createElement('span');
      s.className = 'kit-char';
      s.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(s);
      return s;
    });
    el.dataset.kitSplit = '1';
    return spans;
  }

  /**
   * Per-character blur-in for numerals and short labels (no translate).
   * opts: { at, stagger=0.08, duration=0.28, blur=8 }
   */
  function blurIn(tl, target, opts = {}) {
    const { at = 0, stagger = 0.08, duration = 0.28, blur = 8 } = opts;
    const chars = split(target);
    chars.forEach((c, i) => {
      ft(tl, c, { opacity: 0, filter: `blur(${blur}px)` }, { opacity: 1, filter: 'blur(0px)', duration, ease: 'power3.out' }, at + i * stagger);
    });
    return at + (chars.length - 1) * stagger + duration;
  }

  /**
   * Slot-machine roll through values on a .kit-roll element: shows values[0], rolls to values[i+1]
   * at times[i]. opts: { duration=0.45 }
   */
  function roll(tl, target, values, times, opts = {}) {
    const el = one(target);
    const { duration = 0.45 } = opts;
    if (!el.querySelector('.kit-roll__track')) {
      el.innerHTML = '<span class="kit-roll__track">' + values.map((v) => '<span>' + v + '</span>').join('') + '</span>';
    }
    el.setAttribute('data-layout-allow-overflow', '');
    const track = el.querySelector('.kit-roll__track');
    const step = 100 / values.length;
    tl.set(track, { yPercent: 0, immediateRender: firstTouch(track, ['yPercent']) }, 0);
    let end = 0;
    times.forEach((t, i) => {
      tl.to(track, { yPercent: -step * (i + 1), duration, ease: 'power3.inOut' }, t);
      end = t + duration;
    });
    return end;
  }

  /**
   * Count a number up (or down). The element's text should already hold the start value.
   * opts: { at, from=0, to, duration=1.4, decimals=0, pad=0, suffix='', ease='power2.out', group=false }
   */
  function count(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, from = 0, to, duration = 1.4, decimals = 0, pad = 0, suffix = '', ease = 'power2.out', group = false } = opts;
    const fmt = (v) => {
      let s = v.toFixed(decimals);
      if (group) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
      if (pad) s = s.padStart(pad, '0');
      return s + suffix;
    };
    const state = { v: from };
    el.textContent = fmt(from);
    tl.fromTo(state, { v: from }, { v: to, duration, ease, immediateRender: false, onUpdate: () => (el.textContent = fmt(state.v)) }, at);
    return at + duration;
  }

  /**
   * Generic fade/blur entrance for anything (labels, icons, panels). No translate by default.
   * opts: { at, duration=0.35, blur=8, y=0, ease='power3.out' }
   */
  function enter(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, duration = 0.35, blur = 8, y = 0, ease = 'power3.out' } = opts;
    const from = { opacity: 0, filter: `blur(${blur}px)` };
    const to = { opacity: 1, filter: 'blur(0px)', duration, ease };
    if (y) {
      from.y = y;
      to.y = 0;
    }
    return ft(tl, el, from, to, at);
  }

  /** Exit: 40–50 % shorter than the entrance, accelerating. opts: { at, duration=0.2, blur=6 } */
  function leave(tl, target, opts = {}) {
    const el = one(target);
    const { at = 0, duration = 0.2, blur = 6 } = opts;
    return ft(tl, el, { opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: `blur(${blur}px)`, duration, ease: 'power2.in' }, at);
  }

  window.KIT = {
    version: '1.0.0',
    rng,
    push,
    deviceIn,
    deviceOut,
    screenSwap,
    show,
    scroll,
    ring,
    tap,
    sparkle,
    dust,
    steps,
    split,
    blurIn,
    roll,
    count,
    enter,
    leave,
  };
})();
