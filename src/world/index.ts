// World bootstrap. Small on purpose: it runs with the page, decides how much
// world this machine gets, tracks the scroll position, and only then (after the
// first paint) fetches the three.js engine as a separate chunk.
//
// What the rest of the site can rely on:
//   <html data-world-tier="high|mid|low|off">   chosen quality tier
//   <html data-world-scene="top|work|…">        the station the climb is nearest to
//   <html style="--world-progress: 0..1">        how far up the stairs the page is
//   window events  world:ready  { tier }         first 3D frame is on screen
//                  world:tier   { tier, previous }
//   window.__world { tier, progress, scene, setTier(tier) }
import { POSTER_SCENES, SCENE_P, isScene, isTier, type SceneId, type Tier } from './config';
import type { Engine } from './engine/engine';

interface WorldApi {
  tier: Tier;
  progress: number;
  scene: SceneId;
  setTier(t: Tier): void;
  engine: Engine | null;
}
declare global {
  interface Window {
    __world?: WorldApi;
  }
}

const html = document.documentElement;
const root = document.querySelector<HTMLElement>('[data-world]');
const query = new URLSearchParams(location.search);

// ── quality tier ───────────────────────────────────────────────────────────
function detectTier(): Tier {
  const forced = query.get('tier');
  if (isTier(forced)) return forced;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return 'off';

  let renderer = '';
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return 'off';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    renderer = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    return 'off';
  }
  if (/swiftshader|llvmpipe|software|basic render/i.test(renderer)) return 'off';

  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 4;
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent) || (nav.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 820);
  const strong = /(rtx|gtx|geforce|radeon rx|radeon pro|quadro|\barc\b|apple m\d|apple gpu)/i.test(renderer);
  let level = strong && !mobile ? 0 : 1; // 0 high, 1 mid, 2 low
  if (!strong && /(mali-[4t]|adreno \(?tm\)? ?[2-5]\d\d|powervr|hd graphics [2-5]\d{3}|gma)/i.test(renderer)) level = 2;
  if (mem <= 4 || cores <= 4) level = Math.max(level, 1);
  if (mem <= 2 || cores <= 2) level = 2;
  let tier: Tier = (['high', 'mid', 'low'] as const)[level];

  // a tier this session already had to drop to
  try {
    const kept = sessionStorage.getItem('world:tier');
    if (isTier(kept) && ['high', 'mid', 'low', 'off'].indexOf(kept) > level) tier = kept;
  } catch {
    /* storage unavailable */
  }
  return tier;
}

// ── scroll position → progress ─────────────────────────────────────────────
interface Anchor {
  y: number;
  p: number;
}
let anchors: Anchor[] = [];
let fixedP = 0;
let drift = 0;
const forcedP = query.has('p') ? Math.min(1, Math.max(0, Number(query.get('p')) || 0)) : null;

function measure() {
  const vh = window.innerHeight;
  const max = Math.max(0, document.documentElement.scrollHeight - vh);
  const list: Anchor[] = [];
  const tops = new Map<string, number>();
  document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el) => {
    const id = el.dataset.chapter;
    if (!isScene(id) || tops.has(id) || el.offsetParent === null) return;
    const r = el.getBoundingClientRect();
    const top = r.top + window.scrollY;
    tops.set(id, top);
    if (id === 'river') list.push({ y: top + r.height / 2 - vh / 2, p: SCENE_P.river });
    else if (id === 'top') list.push({ y: 0, p: 0 });
    else if (id === 'contact') list.push({ y: Math.max(max, 1), p: 1 });
    else list.push({ y: top - vh * 0.18, p: SCENE_P[id] });
  });
  // no river marker on the page: it is crossed just before MAGNO arrives
  if (!tops.has('river') && tops.has('proof') && tops.has('magno')) {
    list.push({ y: tops.get('magno')! - vh * 0.66, p: SCENE_P.river });
  }
  list.sort((a, b) => a.p - b.p);
  for (let i = 0; i < list.length; i++) {
    list[i].y = Math.min(Math.max(list[i].y, 0), Math.max(max, 1));
    if (i > 0 && list[i].y <= list[i - 1].y) list[i].y = list[i - 1].y + 1;
  }
  anchors = list;
  // pages without chapters hold one scene and climb a few steps while you read
  const scene = root?.dataset.scene;
  fixedP = isScene(scene) ? SCENE_P[scene] : anchors.length === 1 ? anchors[0].p : 0;
  drift = max > 0 ? Math.min(0.05, max / 60000) : 0;
}

function progressAt(y: number) {
  if (forcedP !== null) return forcedP;
  if (anchors.length < 2) {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return Math.min(1, fixedP + drift * Math.min(1, y / max));
  }
  if (y <= anchors[0].y) return anchors[0].p;
  for (let i = 1; i < anchors.length; i++) {
    const b = anchors[i];
    if (y <= b.y) {
      const a = anchors[i - 1];
      return a.p + ((b.p - a.p) * (y - a.y)) / (b.y - a.y);
    }
  }
  return anchors[anchors.length - 1].p;
}

function nearestScene(p: number): SceneId {
  let best: SceneId = 'top';
  let d = 2;
  for (const id of POSTER_SCENES) {
    const dd = Math.abs(SCENE_P[id] - p);
    if (dd < d) {
      d = dd;
      best = id;
    }
  }
  return best;
}

// ── still images (no WebGL, reduced motion, or before the engine is up) ────
const layers = root ? Array.from(root.querySelectorAll<HTMLElement>('[data-world-poster]')) : [];
let front = 0;
let shown: SceneId | null = isScene(root?.dataset.scene) ? (root!.dataset.scene as SceneId) : 'top';

function showPoster(scene: SceneId) {
  if (scene === shown || layers.length < 2) return;
  shown = scene;
  const url = `/world/${scene}.webp`;
  const img = new Image();
  img.onload = () => {
    if (shown !== scene) return;
    const next = layers[1 - front];
    next.style.backgroundImage = `url("${url}")`;
    next.classList.add('is-front');
    layers[front].classList.remove('is-front');
    front = 1 - front;
  };
  img.src = url;
}

// ── run ────────────────────────────────────────────────────────────────────
function boot() {
  if (!root) return;
  const api: WorldApi = {
    tier: 'off',
    progress: 0,
    scene: 'top',
    engine: null,
    setTier,
  };
  window.__world = api;

  let cssP = -1;
  let ticking = false;
  function update() {
    ticking = false;
    const p = progressAt(window.scrollY);
    api.progress = p;
    if (Math.abs(p - cssP) >= 0.002 || (p !== cssP && (p === 0 || p === 1))) {
      cssP = p;
      html.style.setProperty('--world-progress', p.toFixed(3));
    }
    const scene = nearestScene(p);
    if (scene !== api.scene) {
      api.scene = scene;
      html.dataset.worldScene = scene;
    }
    if (api.tier === 'off' || !api.engine) showPoster(scene);
  }
  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }
  let remeasure = 0;
  function onLayout() {
    clearTimeout(remeasure);
    remeasure = window.setTimeout(() => {
      measure();
      update();
    }, 120);
  }

  function announceTier(next: Tier) {
    const previous = api.tier;
    api.tier = next;
    html.dataset.worldTier = next;
    if (previous !== next) window.dispatchEvent(new CustomEvent('world:tier', { detail: { tier: next, previous } }));
  }

  let loading = false;
  /** The tier as it is right now (it can change while the engine chunk is loading). */
  const tierNow = (): Tier => api.tier;
  async function loadEngine() {
    const canvas = root!.querySelector<HTMLCanvasElement>('[data-world-canvas]');
    if (loading || api.engine || tierNow() === 'off' || !canvas) return;
    loading = true;
    try {
      const { startEngine } = await import('./engine/engine');
      const tier = tierNow();
      if (tier === 'off') return;
      api.engine = startEngine({
        canvas,
        tier,
        progress: () => api.progress,
        onReady() {
          root!.classList.add('is-live');
          window.dispatchEvent(new CustomEvent('world:ready', { detail: { tier: api.tier } }));
        },
        onTier(next) {
          try {
            sessionStorage.setItem('world:tier', next);
          } catch {
            /* storage unavailable */
          }
          if (next === 'off') goOff();
          announceTier(next);
        },
      });
    } catch (err) {
      console.warn('[world] 3D could not start, showing the still image.', err);
      goOff();
      announceTier('off');
    } finally {
      loading = false;
    }
  }

  function goOff() {
    api.engine?.destroy();
    api.engine = null;
    root!.classList.remove('is-live');
    shown = null;
    showPoster(api.scene);
  }

  function setTier(next: Tier) {
    if (next === api.tier) return;
    if (next === 'off') {
      goOff();
      announceTier('off');
      return;
    }
    announceTier(next);
    if (api.engine) api.engine.setTier(next);
    else void loadEngine();
  }

  measure();
  api.progress = progressAt(window.scrollY);
  api.scene = nearestScene(api.progress);
  html.dataset.worldScene = api.scene;
  update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onLayout, { passive: true });
  window.addEventListener('load', onLayout);
  if ('ResizeObserver' in window) new ResizeObserver(onLayout).observe(document.body);

  // The tier needs a WebGL probe; keep it and the engine off the first paint.
  const idle = (fn: () => void) =>
    'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 200);
  const afterPaint = (fn: () => void) => {
    let done = false;
    const go = () => {
      if (done) return;
      done = true;
      idle(fn);
    };
    requestAnimationFrame(() => requestAnimationFrame(go));
    setTimeout(go, 1200); // frames may not be running yet (tab opened in the background)
  };
  afterPaint(() => {
    announceTier(detectTier());
    if (api.tier === 'off') {
      shown = null;
      showPoster(api.scene);
    } else {
      void loadEngine();
    }
    if (query.has('debug')) void import('./debug').then((m) => m.mountDebug(api));
  });
}

boot();
