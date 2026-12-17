// data-sandtext: a heading forms out of golden sand. Grains fly in (from the guide star's side of the
// screen, --world-star-x/-y, and from around the words), gather into the letters on a 2D canvas laid
// over the heading, and the real text fades in under them as the canvas fades away. The world
// answers with a burst of dreamsand ('world:burst'). UI v2 brief §1 and §8.
//
//   <h2 data-sandtext>고객 과업</h2>
//       below the fold: hidden until it forms (only under html.js, never with .ui-static or
//       reduced motion), formed the first time it comes into view
//   <h1 data-sandtext="settle">배동혁</h1>
//       never hidden (the first screen's name is the LCP): gold sparks drift in and settle onto
//       the text that is already there, then sink into it
//
// A form heading already on screen when the page loads is treated as settle: nothing on screen is
// ever hidden after the fact. Grains by tier (html[data-world-tier]): high about 2500, mid about
// 1200; low and off get no grains (a hidden heading simply fades in). Reduced motion: nothing hidden,
// nothing moves. The text stays in the DOM the whole time (screen readers, no scripts, copy).
//
// Marks: [data-sandtext-state="wait"] (hidden, waiting), "play", "done". Events on the heading
// (bubbling): 'sandtext:start', 'sandtext:done'. Content added later: dispatch 'ui:init' on it.
// Safe to call more than once; every heading plays once.
import { root, still, tier, whenIdle } from './env';
import { worldBurst } from './worldlink';

type Mode = 'form' | 'settle';

const wired = new WeakSet<Element>();
let io: IntersectionObserver | null = null;
let styled = false;
let listening = false;

const GRAINS = { high: 2500, mid: 1200 } as const;
/** seconds: grains in flight, then the cross-fade to the real text */
const FORM_T = 1.1;
const SETTLE_T = 1.5;
const FADE_T = 0.45;
/** #FFE39A → #FFC23D (tokens --gold-glow … --gold), and a touch of amber */
const GOLD = ['#FFE39A', '#FFD36E', '#FFC23D', '#FFB43A'];

/** The hidden state lives in a rule only scripts add, so without scripts nothing is ever hidden. */
function addStyle() {
  if (styled) return;
  styled = true;
  const css = document.createElement('style');
  css.setAttribute('data-sandtext-css', '');
  css.textContent =
    "html.js:not(.ui-static) [data-sandtext-state='wait']{opacity:0}" +
    "[data-sandtext-state='play']{transition:opacity .5s cubic-bezier(.22,1,.36,1)}" +
    "[data-sandtext-state='play'][data-sandtext-hide]{opacity:0}" +
    '.sandtext-canvas{position:fixed;left:0;top:0;pointer-events:none;z-index:calc(var(--z-chrome,40) - 1);' +
    'transition:opacity .45s cubic-bezier(.22,1,.36,1)}';
  document.head.append(css);
}

const inView = (r: DOMRect) => r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;

/** Wire the [data-sandtext] headings inside `scope`. isStill: nothing may move (reduced motion). */
export function initSandText(scope: ParentNode = document, isStill = still) {
  if (!listening) {
    listening = true;
    document.addEventListener('ui:init', (e) => initSandText(e.target as ParentNode, isStill));
  }
  const els = Array.from(scope.querySelectorAll<HTMLElement>('[data-sandtext]'));
  if (scope instanceof HTMLElement && scope.matches('[data-sandtext]')) els.push(scope);
  if (!els.length) return;
  const reduced = isStill || still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const el of els) {
    if (wired.has(el)) continue;
    wired.add(el);
    if (reduced) {
      el.dataset.sandtextState = 'done';
      continue;
    }
    addStyle();
    let mode: Mode = el.dataset.sandtext === 'settle' ? 'settle' : 'form';
    // nothing that is on screen already is hidden after the fact
    if (mode === 'form' && inView(el.getBoundingClientRect())) mode = 'settle';
    el.dataset.sandtextMode = mode;
    if (mode === 'form') el.dataset.sandtextState = 'wait';
    observe(el);
  }
}

function observe(el: HTMLElement) {
  if (!('IntersectionObserver' in window)) {
    show(el);
    return;
  }
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io!.unobserve(e.target);
        const h = e.target as HTMLElement;
        if (h.dataset.sandtextMode === 'settle') whenIdle(() => void play(h, 'settle'), 1200);
        else
          // a beat later, and only if it is still there: a jump through the page (the dock, an anchor)
          // passes several titles in a moment, and those are simply shown
          window.setTimeout(() => {
            const r = h.getBoundingClientRect();
            if (r.bottom > 0 && r.top < window.innerHeight) void play(h, 'form');
            else show(h);
          }, 140);
      }
    },
    // formed once its top is well into the screen
    { rootMargin: '0px 0px -12% 0px', threshold: 0 },
  );
  io.observe(el);
}

/** Show the real text at once (no grains on this machine, or something went wrong). */
function show(el: HTMLElement, fade = false) {
  if (fade && el.dataset.sandtextState === 'wait') {
    el.setAttribute('data-sandtext-hide', '');
    el.dataset.sandtextState = 'play';
    requestAnimationFrame(() => requestAnimationFrame(() => el.removeAttribute('data-sandtext-hide')));
    window.setTimeout(() => (el.dataset.sandtextState = 'done'), 700);
    return;
  }
  el.removeAttribute('data-sandtext-hide');
  el.dataset.sandtextState = 'done';
}

async function play(el: HTMLElement, mode: Mode) {
  const state = el.dataset.sandtextState;
  if (state === 'play' || state === 'done') return;
  const t = tier();
  const n = t === 'high' || t === 'mid' ? GRAINS[t] : 0;
  if (!n || document.hidden || root.classList.contains('ui-static')) return show(el, mode === 'form');
  // safety: whatever happens, the heading is shown within a few seconds
  const safety = window.setTimeout(() => show(el), 4000);
  try {
    await fontOf(el);
    const glyphs = sample(el, mode === 'settle' ? Math.round(n * 0.55) : n);
    if (!glyphs) {
      clearTimeout(safety);
      return show(el, mode === 'form');
    }
    worldBurst(mode === 'form' ? 0.65 : 0.45, 'sandtext');
    el.dispatchEvent(new CustomEvent('sandtext:start', { bubbles: true, detail: { mode } }));
    if (mode === 'form') {
      // hidden while the grains fly: the play state carries the fade-in transition
      el.setAttribute('data-sandtext-hide', '');
      el.dataset.sandtextState = 'play';
    }
    await animate(el, glyphs, mode, t === 'high' ? 1.5 : 1);
  } catch (err) {
    console.error('[ui] sandtext:', err);
  }
  clearTimeout(safety);
  el.removeAttribute('data-sandtext-hide');
  el.dataset.sandtextState = 'done';
  el.dispatchEvent(new CustomEvent('sandtext:done', { bubbles: true, detail: { mode } }));
}

// ── the letters as points ─────────────────────────────────────────────────

/** Canvas font shorthand from a computed style (no line height: the canvas does not take one). */
function fontString(cs: CSSStyleDeclaration) {
  const stretch = cs.fontStretch && cs.fontStretch !== '100%' && cs.fontStretch !== 'normal' ? `${cs.fontStretch} ` : '';
  return `${cs.fontStyle} ${cs.fontWeight} ${stretch}${cs.fontSize} ${cs.fontFamily}`;
}

/**
 * Wait for the heading's own face (subset fonts can arrive late), at most 1.2 s. It waits for the
 * loads the page has already started (document.fonts.ready) and never asks for faces itself:
 * document.fonts.load() would fetch every face whose unicode-range touches the text, the package
 * slices the site subset already covers included.
 */
async function fontOf(el: HTMLElement) {
  if (!document.fonts) return;
  try {
    if (document.fonts.check(fontString(getComputedStyle(el)), el.textContent || 'A')) return;
  } catch {
    /* an odd font string: just wait below */
  }
  await Promise.race([document.fonts.ready.catch(() => null), new Promise((r) => setTimeout(r, 1200))]);
}

interface Glyphs {
  /** target points, local to the heading's box (CSS px): x, y pairs */
  pts: Float32Array;
  /** 1 for points on the outline of a letter */
  edge: Uint8Array;
  n: number;
  w: number;
  h: number;
  /** average distance between points (CSS px): the size grains are drawn at */
  step: number;
  /** font size of the heading (CSS px) */
  em: number;
}

const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const graphemes = (s: string) => (segmenter ? Array.from(segmenter.segment(s), (g) => g.segment) : Array.from(s));

/**
 * Draw the heading's characters into an offscreen canvas exactly where the page draws them (one
 * character at a time, at its own box: line breaks, letter spacing and kerning come from the page),
 * then pick n points inside the letters, a third of them on the outlines so the shapes read crisp.
 */
function sample(el: HTMLElement, n: number): Glyphs | null {
  const box = el.getBoundingClientRect();
  if (box.width < 4 || box.height < 4) return null;
  const em = parseFloat(getComputedStyle(el).fontSize) || 16;
  const pad = Math.ceil(em * 0.3);
  const W = box.width + pad * 2;
  const H = box.height + pad * 2;
  const scale = Math.min(1, Math.sqrt(380_000 / (W * H)));
  const cw = Math.max(1, Math.ceil(W * scale));
  const ch = Math.max(1, Math.ceil(H * scale));
  const cv = document.createElement('canvas');
  cv.width = cw;
  cv.height = ch;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.scale(scale, scale);
  ctx.translate(pad - box.left, pad - box.top);
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let drawn = 0;
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const parent = node.parentElement;
    if (!parent) continue;
    const cs = getComputedStyle(parent);
    if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    ctx.font = fontString(cs);
    const m = ctx.measureText('Hg가');
    const asc = m.fontBoundingBoxAscent || em * 0.8;
    const desc = m.fontBoundingBoxDescent || em * 0.2;
    const upper = cs.textTransform === 'uppercase';
    const text = node.data;
    let i = 0;
    for (const g of graphemes(text)) {
      const len = g.length;
      if (g.trim()) {
        range.setStart(node, i);
        range.setEnd(node, i + len);
        const rects = range.getClientRects();
        const r = rects[0];
        if (r && r.width > 0) {
          // the character's box is its font's content area: put the baseline where the page has it
          const base = r.top + (r.height - (asc + desc)) / 2 + asc;
          ctx.fillText(upper ? g.toUpperCase() : g, r.left, base);
          drawn++;
        }
      }
      i += len;
    }
  }
  if (!drawn) return null;

  const data = ctx.getImageData(0, 0, cw, ch).data;
  const fill: number[] = [];
  const edge: number[] = [];
  const on = (x: number, y: number) => x >= 0 && y >= 0 && x < cw && y < ch && data[(y * cw + x) * 4 + 3] > 110;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (data[(y * cw + x) * 4 + 3] <= 110) continue;
      const k = y * cw + x;
      if (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1)) edge.push(k);
      else fill.push(k);
    }
  }
  const total = fill.length + edge.length;
  if (total < 12) return null;
  const count = Math.min(n, total);
  const nEdge = Math.min(edge.length, Math.round(count * 0.34));
  const picked = [...pick(edge, nEdge), ...pick(fill, Math.min(fill.length, count - nEdge))];
  const pts = new Float32Array(picked.length * 2);
  const isEdge = new Uint8Array(picked.length);
  picked.forEach((k, i) => {
    const px = (k % cw) + Math.random();
    const py = Math.floor(k / cw) + Math.random();
    pts[i * 2] = px / scale - pad;
    pts[i * 2 + 1] = py / scale - pad;
    isEdge[i] = i < nEdge ? 1 : 0;
  });
  const area = total / (scale * scale);
  return { pts, edge: isEdge, n: picked.length, w: box.width, h: box.height, step: Math.sqrt(area / picked.length), em };
}

/** k random items of a (partial Fisher–Yates on a copy). */
function pick(a: number[], k: number): number[] {
  const b = a.slice();
  const out: number[] = [];
  for (let i = 0; i < k && i < b.length; i++) {
    const j = i + Math.floor(Math.random() * (b.length - i));
    [b[i], b[j]] = [b[j], b[i]];
    out.push(b[i]);
  }
  return out;
}

// ── the grains ────────────────────────────────────────────────────────────

/** The guide star on screen (viewport px), from the world's light; null without the world. */
function starPoint(): [number, number] | null {
  // published by the world (src/world/index.ts) on window.__world, never as a style (no recalc)
  const star = (window as Window & { __world?: { star?: { x: number; y: number } } }).__world?.star;
  if (!star) return null;
  const { x, y } = star;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return [(x / 100) * window.innerWidth, (y / 100) * window.innerHeight];
}

let glowSprite: HTMLCanvasElement | null = null;
function glow(): HTMLCanvasElement {
  if (glowSprite) return glowSprite;
  const s = 32;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, 'rgba(255,244,200,1)');
  grad.addColorStop(0.25, 'rgba(255,227,154,0.55)');
  grad.addColorStop(1, 'rgba(255,194,61,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  glowSprite = c;
  return c;
}

/** One soft round grain per gold tone (drawn scaled: cheaper than paths, rounder than squares). */
let grainSprites: HTMLCanvasElement[] | null = null;
function grains(): HTMLCanvasElement[] {
  if (grainSprites) return grainSprites;
  grainSprites = GOLD.map((hex) => {
    const s = 16;
    const c = document.createElement('canvas');
    c.width = c.height = s;
    const g = c.getContext('2d')!;
    const [r, gg, b] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
    const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    grad.addColorStop(0, 'rgba(255,248,222,1)');
    grad.addColorStop(0.28, `rgba(${r},${gg},${b},1)`);
    grad.addColorStop(0.55, `rgba(${r},${gg},${b},0.55)`);
    grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = grad;
    g.fillRect(0, 0, s, s);
    return c;
  });
  return grainSprites;
}

const easeOut = (u: number) => 1 - (1 - u) ** 3;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Fly the grains in and hand over to the real text. One fixed canvas over the screen while it plays;
 * the targets follow the heading's box every frame, so scrolling meanwhile is fine.
 */
function animate(el: HTMLElement, g: Glyphs, mode: Mode, dprMax: number): Promise<void> {
  return new Promise((done) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, dprMax);
    const canvas = document.createElement('canvas');
    canvas.className = 'sandtext-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    const ctx = canvas.getContext('2d');
    if (!ctx) return done();
    document.body.append(canvas);

    const n = g.n;
    const box0 = el.getBoundingClientRect();
    const star = starPoint();
    // start (local to the heading, at the start), timing and look of every grain
    const sx = new Float32Array(n);
    const sy = new Float32Array(n);
    const delay = new Float32Array(n);
    const dur = new Float32Array(n);
    const swirl = new Float32Array(n);
    const size = new Float32Array(n);
    const tone = new Uint8Array(n);
    const glint = new Uint8Array(n);
    const phase = new Float32Array(n);
    const reach = Math.max(g.w, g.h);
    const total = mode === 'form' ? FORM_T : SETTLE_T;
    for (let i = 0; i < n; i++) {
      const tx = g.pts[i * 2];
      const ty = g.pts[i * 2 + 1];
      const across = tx / Math.max(1, g.w); // 0 left .. 1 right: the words form in reading order
      if (mode === 'form') {
        const fromStar = star && Math.random() < 0.55;
        if (fromStar) {
          // poured from the star: a loose stream that widens as it comes
          const a = Math.random() * Math.PI * 2;
          const r = Math.random() * Math.min(vw, vh) * 0.12;
          sx[i] = star![0] + Math.cos(a) * r - box0.left;
          sy[i] = star![1] + Math.sin(a) * r - box0.top;
        } else {
          // blown in from around the words (more from below and the left: sand on the wind)
          const a = Math.random() * Math.PI * 2;
          const r = reach * (0.25 + 0.75 * Math.random() ** 0.7) * 0.7;
          sx[i] = tx + Math.cos(a) * r - g.w * 0.08;
          sy[i] = ty + Math.sin(a) * r * 0.6 + g.h * 0.25;
        }
        delay[i] = 0.24 * across + 0.1 * Math.random();
        dur[i] = 0.6 + 0.16 * Math.random();
        swirl[i] = (Math.random() - 0.5) * 0.5;
      } else {
        // settle: a short drift onto the letters, from the star's side when there is one
        const a = star ? Math.atan2(star[1] - (box0.top + ty), star[0] - (box0.left + tx)) + (Math.random() - 0.5) * 1.4 : Math.random() * Math.PI * 2;
        const r = g.em * (0.12 + 0.5 * Math.random() ** 1.5);
        sx[i] = tx + Math.cos(a) * r;
        sy[i] = ty + Math.sin(a) * r;
        delay[i] = 0.38 * across + 0.12 * Math.random();
        dur[i] = 0.55 + 0.2 * Math.random();
        swirl[i] = (Math.random() - 0.5) * 0.8;
      }
      size[i] = Math.min(3.2, Math.max(1.1, g.step * (0.34 + 0.34 * Math.random() ** 2) * (g.edge[i] ? 0.85 : 1)));
      tone[i] = Math.floor(Math.random() * GOLD.length);
      glint[i] = Math.random() < (mode === 'form' ? 0.04 : 0.09) ? 1 : 0;
      phase[i] = Math.random() * 6.283;
    }
    const sprite = glow();
    const dots = grains();

    let t0 = -1;
    let handed = false;
    let fading = false;
    let raf = 0;
    const end = () => {
      cancelAnimationFrame(raf);
      canvas.remove();
      done();
    };
    const frame = (now: number) => {
      if (t0 < 0) t0 = now;
      const t = (now - t0) / 1000;
      const box = el.getBoundingClientRect();
      // gone far off screen, or the screen changed size: finish now
      if (box.bottom < -vh * 0.5 || box.top > vh * 1.5 || window.innerWidth !== vw) return end();
      const ox = box.left;
      const oy = box.top;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const u = Math.min(1, Math.max(0, (t - delay[i]) / dur[i]));
        if (u <= 0 && mode === 'settle') continue;
        const e = easeOut(u);
        const tx = g.pts[i * 2];
        const ty = g.pts[i * 2 + 1];
        const dx = tx - sx[i];
        const dy = ty - sy[i];
        // a curve across the way, gone by the landing
        const bend = Math.sin(u * Math.PI) * (1 - u) * swirl[i];
        const x = ox + sx[i] + dx * e - dy * bend;
        const y = oy + sy[i] + dy * e + dx * bend;
        let a: number;
        if (mode === 'form') {
          a = smooth(0, 0.18, u) * (0.55 + 0.45 * u);
        } else {
          // settle: brighten while drifting in, then sink into the letters
          const after = t - delay[i] - dur[i];
          a = smooth(0, 0.25, u) * (1 - smooth(0.05, 0.55, after));
          if (a <= 0.003) continue;
        }
        // landing: a short flash
        const land = u > 0.86 ? Math.max(0, 1 - Math.abs(u - 0.97) / 0.11) : 0;
        const tw = 0.75 + 0.25 * Math.sin(t * 9 + phase[i]);
        // (a grain in flight is drawn a little larger and softer: it reads as speed)
        const s = size[i] * (2 + 1.2 * (1 - e));
        ctx.globalAlpha = Math.min(1, a * tw * (1 + land));
        ctx.drawImage(dots[tone[i]], x - s / 2, y - s / 2, s, s);
        if (glint[i]) {
          const gs = s * (3.5 + 3 * land + 1.5 * Math.sin(t * 7 + phase[i]));
          ctx.globalAlpha = Math.min(1, a * (0.55 + 0.45 * land));
          ctx.drawImage(sprite, x - gs / 2, y - gs / 2, gs, gs);
        }
      }
      ctx.globalAlpha = 1;
      // the real text comes in under the landed grains, then the grains go
      if (mode === 'form' && !handed && t >= total * 0.86) {
        handed = true;
        el.removeAttribute('data-sandtext-hide');
      }
      const out = mode === 'form' ? total * 0.98 : total;
      if (!fading && t >= out) {
        fading = true;
        canvas.style.opacity = '0';
        window.setTimeout(end, FADE_T * 1000 + 40);
      }
      if (fading && t > out + FADE_T + 0.3) return end();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  });
}
