// Tiles and the light they take from the world (UI v2). Owned by the design-system stream (U1).
//
//   data-rise        tiles rise 24px and fade in when they enter, a batch at a time with a short
//                    stagger (CSS transition on `translate`/`opacity`, marker data-risen, --rise-delay)
//   .glass           hairline and inner light point at the guide star: --glass-a (angle), --glass-x/-y
//                    (where the light falls inside), --glass-near (0..1), from the world's
//                    --world-star-x / --world-star-y on <html> (percent of the viewport) and the
//                    element's place on screen. Only elements in view are measured.
//   data-tile        hover / focus sends document event 'world:pulse' { x, y, strength, nx, ny, kind }
//                    (x, y in CSS px from the viewport's top-left as in U2's worldlink.ts, nx, ny 0..1)
//                    so a pulse runs along the light ribbon behind the tile
//   .bento .tile     lean a little with the pointer (the `rotate` property; `transform` stays free for
//                    the hover tilt of tilt.ts). Fine pointers only, never with reduced motion.
//   data-mreveal     <MediaReveal>: mask wipe with a gold seam when it enters (marker data-shown)
//   data-otitle      <OutlineTitle>: --fill 0..1 follows the scroll (ghost → ink); size h1 fills by CSS
//
// Everything is transform / opacity (clip-path for the wipe and the fill, as the brief allows).
// With reduced motion (or after the 6 s safety timer) every marker is set at once and nothing moves.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { finePointer, root, tier } from './env';

const risen = new WeakSet<Element>();
const glassSeen = new WeakSet<Element>();
const visibleGlass = new Set<HTMLElement>();
let riseObserver: IntersectionObserver | null = null;
/** watches the band above the screen: a tile a jump scrolled past is shown at once */
let aboveObserver: IntersectionObserver | null = null;
let glassObserver: IntersectionObserver | null = null;
let revealObserver: IntersectionObserver | null = null;
let globalsWired = false;

// ── data-rise ───────────────────────────────────────────────────────────────
function showAbove(entries: IntersectionObserverEntry[]) {
  for (const e of entries) {
    if (!e.isIntersecting || e.boundingClientRect.top >= 0) continue;
    riseObserver?.unobserve(e.target);
    aboveObserver?.unobserve(e.target);
    e.target.setAttribute('data-risen', '');
  }
}

function riseBatch(entries: IntersectionObserverEntry[]) {
  const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
  // reading order: top to bottom, then left to right
  entering.sort((a, b) => {
    const ra = a.getBoundingClientRect();
    const rb = b.getBoundingClientRect();
    return Math.abs(ra.top - rb.top) > 8 ? ra.top - rb.top : ra.left - rb.left;
  });
  entering.forEach((el, i) => {
    riseObserver?.unobserve(el);
    aboveObserver?.unobserve(el);
    el.style.setProperty('--rise-delay', `${Math.min(i * 0.08, 0.4).toFixed(2)}s`);
    requestAnimationFrame(() => el.setAttribute('data-risen', ''));
    // the delay only belongs to the entrance
    window.setTimeout(() => el.style.removeProperty('--rise-delay'), 1600 + i * 80);
  });
}

function initRise(scope: ParentNode, still: boolean) {
  const found = Array.from(scope.querySelectorAll<HTMLElement>('[data-rise]:not([data-risen])')).filter((el) => !risen.has(el));
  if (!found.length) return;
  found.forEach((el) => risen.add(el));
  if (still || typeof IntersectionObserver === 'undefined') {
    found.forEach((el) => el.setAttribute('data-risen', ''));
    return;
  }
  // threshold 0: a tile starts rising the moment its top edge is 8% inside the screen (a tall tile
  // never waits for a share of its area)
  riseObserver ??= new IntersectionObserver(riseBatch, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
  // tiles above the screen (a dock jump landed past them) are shown at once, without motion, so
  // scrolling back up never finds empty sand. The root here is everything above the viewport.
  aboveObserver ??= new IntersectionObserver(showAbove, { rootMargin: '100000px 0px -100% 0px', threshold: 0 });
  found.forEach((el) => {
    riseObserver!.observe(el);
    aboveObserver!.observe(el);
  });
}

// ── glass light from the guide star ────────────────────────────────────────
const star = { x: 64, y: 14 };
/** The token defaults (tokens.css), read once: later reads touch only the inline style (no recalc). */
const fallback = { x: 64, y: 14, read: false };

function readStar() {
  if (!fallback.read) {
    fallback.read = true;
    const cs = getComputedStyle(root);
    fallback.x = parseFloat(cs.getPropertyValue('--world-star-x')) || 64;
    fallback.y = parseFloat(cs.getPropertyValue('--world-star-y')) || 14;
  }
  // the world writes these inline on <html>
  const read = (name: string, alt: number) => {
    const n = parseFloat(root.style.getPropertyValue(name));
    return Number.isFinite(n) ? n : alt;
  };
  const x = read('--world-star-x', fallback.x);
  const y = read('--world-star-y', fallback.y);
  const changed = Math.abs(x - star.x) > 0.2 || Math.abs(y - star.y) > 0.2;
  star.x = x;
  star.y = y;
  return changed;
}

let lightQueued = false;
function queueLight() {
  if (lightQueued) return;
  lightQueued = true;
  requestAnimationFrame(updateLight);
}

function updateLight() {
  lightQueued = false;
  if (!visibleGlass.size) return;
  const W = window.innerWidth;
  const H = window.innerHeight;
  const sx = (star.x / 100) * W;
  const sy = (star.y / 100) * H;
  const diag = Math.hypot(W, H);
  // read every box first, then write (one layout pass)
  const boxes = Array.from(visibleGlass, (el) => [el, el.getBoundingClientRect()] as const);
  for (const [el, r] of boxes) {
    if (!r.width || !r.height) continue;
    const dx = sx - (r.left + r.width / 2);
    const dy = sy - (r.top + r.height / 2);
    const a = Math.round((Math.atan2(dx, -dy) * 180) / Math.PI);
    const gx = Math.round(Math.min(130, Math.max(-30, ((sx - r.left) / r.width) * 100)));
    const gy = Math.round(Math.min(130, Math.max(-30, ((sy - r.top) / r.height) * 100)));
    const near = Math.min(1, Math.max(0, 1 - Math.hypot(dx, dy) / (diag * 0.95))).toFixed(2);
    const s = el.style;
    if (s.getPropertyValue('--glass-a') !== `${a}deg`) s.setProperty('--glass-a', `${a}deg`);
    if (s.getPropertyValue('--glass-x') !== `${gx}%`) s.setProperty('--glass-x', `${gx}%`);
    if (s.getPropertyValue('--glass-y') !== `${gy}%`) s.setProperty('--glass-y', `${gy}%`);
    if (s.getPropertyValue('--glass-near') !== near) s.setProperty('--glass-near', near);
  }
}

function initGlass(scope: ParentNode) {
  const found = Array.from(scope.querySelectorAll<HTMLElement>('.glass')).filter((el) => !glassSeen.has(el));
  if (!found.length) return;
  glassObserver ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visibleGlass.add(e.target as HTMLElement);
        else visibleGlass.delete(e.target as HTMLElement);
      }
      queueLight();
    },
    { rootMargin: '10% 0px' },
  );
  for (const el of found) {
    glassSeen.add(el);
    glassObserver.observe(el);
  }
}

// ── pointer lean ────────────────────────────────────────────────────────────
function initLean() {
  if (!finePointer.matches || tier() === 'off') return;
  const target = { x: 0, y: 0 };
  const now = { x: 0, y: 0 };
  let raf = 0;
  const MAX = 0.4; // degrees: a breath, not a tilt
  const step = () => {
    raf = 0;
    now.x += (target.x - now.x) * 0.08;
    now.y += (target.y - now.y) * 0.08;
    const settled = Math.abs(target.x - now.x) < 0.002 && Math.abs(target.y - now.y) < 0.002;
    const deg = Math.hypot(now.x, now.y) * MAX;
    const value = deg < 0.01 ? '' : `${(-now.y).toFixed(3)} ${now.x.toFixed(3)} 0 ${deg.toFixed(3)}deg`;
    for (const el of visibleGlass) {
      if (!el.classList.contains('tile') || !el.parentElement?.classList.contains('bento')) continue;
      el.style.rotate = value;
    }
    if (!settled) raf = requestAnimationFrame(step);
  };
  window.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'touch') return;
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(step);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    target.x = 0;
    target.y = 0;
    if (!raf) raf = requestAnimationFrame(step);
  });
}

// ── world:pulse ─────────────────────────────────────────────────────────────
function initPulse() {
  let last: Element | null = null;
  let lastAt = 0;
  const send = (tile: HTMLElement) => {
    const t = performance.now();
    if (tile === last && t - lastAt < 900) return;
    last = tile;
    lastAt = t;
    const r = tile.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    document.dispatchEvent(
      new CustomEvent('world:pulse', {
        detail: { x, y, strength: 0.8, nx: x / window.innerWidth, ny: y / window.innerHeight, kind: tile.dataset.kind ?? 'tile' },
      }),
    );
  };
  document.addEventListener('pointerover', (e) => {
    if ((e as PointerEvent).pointerType === 'touch') return;
    const tile = (e.target as Element | null)?.closest?.<HTMLElement>('[data-tile]');
    if (tile && tile !== last) send(tile);
    else if (!tile) last = null;
  });
  document.addEventListener('focusin', (e) => {
    const tile = (e.target as Element | null)?.closest?.<HTMLElement>('[data-tile]');
    if (tile) send(tile);
  });
}

// ── <MediaReveal> ───────────────────────────────────────────────────────────
function initMediaReveal(scope: ParentNode, still: boolean) {
  const found = Array.from(scope.querySelectorAll<HTMLElement>('[data-mreveal]:not([data-shown])'));
  if (!found.length) return;
  if (still || typeof IntersectionObserver === 'undefined') {
    found.forEach((el) => el.setAttribute('data-shown', ''));
    return;
  }
  revealObserver ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        revealObserver!.unobserve(e.target);
        e.target.setAttribute('data-shown', '');
      }
    },
    { threshold: 0.22 },
  );
  found.forEach((el) => revealObserver!.observe(el));
}

// ── <OutlineTitle> ──────────────────────────────────────────────────────────
// size h1 fills on arrival by CSS (OutlineTitle.astro): only the other sizes follow the scroll. The
// fill is done when the title's top is 45% down the screen, and snaps to full past 85%, so a
// half-filled word ('Sa|fety') never stays on screen.
const outlined = new WeakSet<Element>();
function initOutline(scope: ParentNode, still: boolean) {
  if (still) return;
  scope.querySelectorAll<HTMLElement>('[data-otitle]:not([data-size="h1"])').forEach((el) => {
    if (outlined.has(el)) return;
    outlined.add(el);
    const top = () => el.getBoundingClientRect().top + window.scrollY;
    const start = () => Math.max(0, top() - window.innerHeight * 0.9);
    const set = (p: number) => el.style.setProperty('--fill', (p > 0.85 ? 1 : p / 0.85).toFixed(3));
    set(0);
    ScrollTrigger.create({
      trigger: el,
      start: () => start(),
      end: () => Math.max(start() + window.innerHeight * 0.3, top() - window.innerHeight * 0.45),
      onUpdate: (self) => set(self.progress),
      onRefresh: (self) => set(self.progress),
    });
  });
}

/** Wire the tiles and effects inside `scope` (idempotent). Called by the UI entry on load and ui:init. */
export function initTiles(scope: ParentNode, still: boolean) {
  gsap.registerPlugin(ScrollTrigger);
  initRise(scope, still);
  initGlass(scope);
  initMediaReveal(scope, still);
  initOutline(scope, still);
  if (globalsWired) return;
  globalsWired = true;
  readStar();
  window.addEventListener('scroll', queueLight, { passive: true });
  window.addEventListener('resize', queueLight, { passive: true });
  // the world writes the star's place on <html> (≤ 20 times a second)
  new MutationObserver(() => {
    if (readStar()) queueLight();
  }).observe(root, { attributes: true, attributeFilter: ['style'] });
  initPulse();
  if (!still) initLean();
}
