// World bootstrap. Small on purpose: it runs with the page, decides how much
// world this machine gets, tracks the scroll position, and only then (after the
// first paint) fetches the three.js engine as a separate chunk.
//
// What the rest of the site can rely on:
//   <html data-world-tier="high|mid|low|off">   chosen quality tier
//   <html data-world-scene="top|magno|…">       the station the climb is nearest to (config.ts SCENE_P)
//   <html style="--world-glow: 0..1">            gold strength of the scene as seen now, in steps of
//                                                 0.05, at most 4 writes a second (CSS reads it)
//   <html data-world-ready="live|still">         the light is measured from the live 3D, or is the
//                                                 still's (tier off, reduced motion: config.ts
//                                                 STATION_LIGHT for the station in view)
//   window events  world:ready  { tier }         first 3D frame is on screen
//                  world:tier   { tier, previous }
//                  world:light  { glow, x, y }   the light moved: x, y = where the guide star is on
//                                                 screen (0-100, percent of the viewport; off screen:
//                                                 the edge point in its direction), ≤ 20 a second
//   window.__world { tier, progress, scene, star: { x, y }, glow, setTier(tier), engine }
//
// Progress and the star's place are NOT written to the DOM: any inline custom property on <html>
// invalidates the style of the whole document, and every script that reads layout in that frame
// then pays for a full recalculation (12 ms on a fast desktop, over 100 ms on a phone). Scripts
// read them from window.__world or the world:light event. What listens the other way, on document:
//   world:pulse  { x, y, strength? }   x, y in viewport px: a pulse down the nearest light ribbon,
//                                       sparks in that direction (a tile under the pointer)
//   world:burst  { strength? }         0..1: dreamsand thrown out from the stairs (a chapter opens)
// Both do nothing without the live 3D or under reduced motion.
//
// Scroll is read from the window (native scroll, or Lenis smoothing the window scroll): no
// scroll container, no hijacking. Chapters are `[data-chapter="<id>"]` sections; ids this file
// does not know are ignored, and any subset of the chapters works.
import { POSTER_SCENES, QUALITY_MEMORY_MS, SCENE_P, STATION_LIGHT, isScene, isTier, type StationId, type Tier } from './config';
import type { Engine } from './engine/engine';
import { anchorsFor, progressBetween, type Anchor, type ChapterBox } from './progress';

interface WorldApi {
  tier: Tier;
  progress: number;
  scene: StationId;
  setTier(t: Tier): void;
  engine: Engine | null;
  /** the GPU as the browser names it ('' if unknown) */
  gpu: string;
  /** where the guide star is on screen (percent of the viewport) */
  star: { x: number; y: number };
  /** gold strength of the scene as seen now (0..1) */
  glow: number;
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
// Start high on any real (hardware) GPU, integrated ones included; the engine measures the
// first frames and only then lowers resolution, and after that the tier, if it must.
// Phones are graded by GPU family. Software renderers get the lowest live tier.

interface Detected {
  tier: Tier;
  gpu: string;
  /** resolution scale to start at (a remembered downgrade) */
  scale: number;
  forced: boolean;
}

const MEMORY_KEY = 'world:quality';
interface Memory {
  tier: Tier;
  scale: number;
  at: number;
  gpu: string;
}

function readMemory(gpu: string): Memory | null {
  try {
    const m = JSON.parse(localStorage.getItem(MEMORY_KEY) || 'null') as Memory | null;
    if (!m || !isTier(m.tier) || m.gpu !== gpu || Date.now() - m.at > QUALITY_MEMORY_MS) return null;
    return m;
  } catch {
    return null;
  }
}
function writeMemory(m: Omit<Memory, 'at'>) {
  try {
    localStorage.setItem(MEMORY_KEY, JSON.stringify({ ...m, at: Date.now() }));
  } catch {
    /* storage unavailable */
  }
}

function probeGpu(): { gl: boolean; hardware: boolean; gpu: string } {
  let gpu = '';
  try {
    const canvas = document.createElement('canvas');
    let gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    let hardware = !!gl;
    if (!gl) gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return { gl: false, hardware: false, gpu };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (/swiftshader|llvmpipe|softpipe|software|basic render|microsoft basic/i.test(gpu)) hardware = false;
    return { gl: true, hardware, gpu };
  } catch {
    return { gl: false, hardware: false, gpu };
  }
}

/** A phone or tablet's starting tier, from its GPU family. */
function mobileTier(gpu: string, mem: number): Tier {
  const g = gpu.toLowerCase();
  let level = 1; // 0 high, 1 mid, 2 low
  const adreno = /adreno[^\d]*(\d{3})/.exec(g);
  const mali = /mali-g(\d{2,3})/.exec(g);
  // iPhone / iPad: the browser does not say which chip, so an A11 and an A18 look the same. Start at
  // mid (dpr ≤ 1.25); the frame-time probe lowers it further on an older phone
  if (/apple/.test(g)) level = 1;
  else if (/immortalis|xclipse/.test(g)) level = 0;
  else if (adreno) {
    const n = Number(adreno[1]);
    level = n >= 730 ? 0 : n >= 610 ? 1 : 2;
  } else if (mali) {
    const n = Number(mali[1]);
    // G7x/G5x (older), G57/G52 → low; G610 and up, G710 and up → mid; G715/G720 → high
    level = n >= 715 ? 0 : n >= 610 || (n >= 76 && n < 100) ? 1 : 2;
  } else if (/mali-[4t]|powervr|sgx|videocore|vivante/.test(g)) level = 2;
  if (mem <= 2) level = 2;
  else if (mem <= 4) level = Math.max(level, 1);
  return (['high', 'mid', 'low'] as const)[level];
}

function detectTier(): Detected {
  const forced = query.get('tier');
  if (isTier(forced)) return { tier: forced, gpu: forced === 'off' ? '' : probeGpu().gpu, scale: 1, forced: true };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return { tier: 'off', gpu: '', scale: 1, forced: false };
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  if (nav.connection?.saveData) return { tier: 'off', gpu: '', scale: 1, forced: false };

  const { gl, hardware, gpu } = probeGpu();
  if (!gl) return { tier: 'off', gpu, scale: 1, forced: false };

  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 4;
  // a phone or tablet by its browser and its pointer, not by the screen size (a touch laptop at 150%
  // scaling has a small screen.width but a fine pointer, and a desktop GPU)
  const mobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent) ||
    (nav.maxTouchPoints > 1 && matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches);
  // integrated graphics (Intel UHD / Iris, AMD 'Radeon Graphics' / Vega): the high tier's shaders
  // take 20 s and more to compile there and then miss 60 fps, so they start at mid
  const integrated = /intel(?!.*\barc\b)|\buhd\b|iris|radeon\(tm\) graphics|radeon graphics|radeon vega|vega \d+ graphics/i.test(gpu);
  let tier: Tier;
  if (!hardware) tier = 'low';
  else if (mobile) tier = mobileTier(gpu, mem);
  else if (/(hd graphics [2-5]\d{3}|gma|hd graphics$|radeon hd [2-7]\d{3})/i.test(gpu) || cores <= 2) tier = 'mid'; // a decade old or older
  else if (integrated) tier = 'mid';
  else tier = 'high';

  // a downgrade this machine had to make in the last half hour
  let scale = 1;
  const kept = readMemory(gpu);
  if (kept) {
    const order: Tier[] = ['high', 'mid', 'low', 'off'];
    const a = order.indexOf(tier);
    const b = order.indexOf(kept.tier);
    if (b > a) tier = kept.tier;
    if (b >= a) scale = kept.scale;
  }
  return { tier, gpu, scale, forced: false };
}

// ── scroll position → progress ─────────────────────────────────────────────
let anchors: Anchor[] = [];
let fixedP = 0;
let drift = 0;
const forcedP = query.has('p') ? Math.min(1, Math.max(0, Number(query.get('p')) || 0)) : null;

function measure() {
  const vh = window.innerHeight;
  const max = Math.max(0, document.documentElement.scrollHeight - vh);
  const boxes: ChapterBox[] = [];
  document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el) => {
    if (el.offsetParent === null) return; // not displayed
    const r = el.getBoundingClientRect();
    boxes.push({ id: el.dataset.chapter, top: r.top + window.scrollY, height: r.height });
  });
  anchors = anchorsFor(boxes, vh, max);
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
  return progressBetween(anchors, y);
}

function nearestScene(p: number): StationId {
  let best: StationId = 'top';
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
let shown: StationId | null = isScene(root?.dataset.scene) ? (root!.dataset.scene as StationId) : 'top';
const portrait = matchMedia('(max-aspect-ratio: 4/5)');

function posterUrl(scene: StationId) {
  return `/world/${scene}${portrait.matches && root?.dataset.portrait !== undefined ? '-portrait' : ''}.webp`;
}

function showPoster(scene: StationId) {
  if (scene === shown || layers.length < 2) return;
  shown = scene;
  const url = posterUrl(scene);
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

// ── world light (UI v2: the tiles are lit from the star) ─────────────────
// The star's place goes out as an event (≤ 20 a second); only the glow is a CSS variable on <html>,
// in 0.05 steps and at most 4 writes a second, because each write restyles the whole document.
const LIGHT_MS = 50; // at most 20 light events a second
const GLOW_MS = 250; // at most 4 style writes a second
const GLOW_STEP = 0.05;
let lightAt = -1e9;
let lightTimer = 0;
let glowAt = -1e9;
let glowTimer = 0;
let glowShown = NaN;
const shownLight = { glow: NaN, x: NaN, y: NaN };
const wantLight = { glow: 0, x: 0, y: 0 };
let lightApi: WorldApi | null = null;

function writeGlow() {
  glowTimer = 0;
  glowAt = performance.now();
  const g = Math.round(wantLight.glow / GLOW_STEP) * GLOW_STEP;
  if (g === glowShown) return;
  glowShown = g;
  html.style.setProperty('--world-glow', g.toFixed(2));
}

function writeLight() {
  lightTimer = 0;
  lightAt = performance.now();
  const { glow, x, y } = wantLight;
  shownLight.glow = glow;
  shownLight.x = x;
  shownLight.y = y;
  if (lightApi) {
    lightApi.star = { x, y };
    lightApi.glow = glow;
  }
  window.dispatchEvent(new CustomEvent('world:light', { detail: { glow, x, y } }));
  const g = Math.round(glow / GLOW_STEP) * GLOW_STEP;
  if (g !== glowShown && !glowTimer) {
    const wait = GLOW_MS - (performance.now() - glowAt);
    if (wait <= 0) writeGlow();
    else glowTimer = window.setTimeout(writeGlow, wait);
  }
}

/** Ask for the light to be shown: now if the last write is old enough, else once the 50 ms are up. */
function setLight(glow: number, x: number, y: number) {
  wantLight.glow = glow;
  wantLight.x = x;
  wantLight.y = y;
  const moved =
    Math.abs(glow - shownLight.glow) >= 0.01 ||
    Math.abs(x - shownLight.x) >= 0.25 ||
    Math.abs(y - shownLight.y) >= 0.25 ||
    !(shownLight.glow === shownLight.glow);
  if (!moved || lightTimer) return;
  const wait = LIGHT_MS - (performance.now() - lightAt);
  if (wait <= 0) writeLight();
  else lightTimer = window.setTimeout(writeLight, wait);
}

/** The still's light for a station (no live 3D to measure it). */
function stationLight(scene: StationId) {
  const s = STATION_LIGHT[scene];
  if (portrait.matches) setLight(s.glow, s.px, s.py);
  else setLight(s.glow, s.x, s.y);
}

// ── run ────────────────────────────────────────────────────────────────────
function boot() {
  if (!root) return;
  const api: WorldApi = {
    tier: 'off',
    progress: 0,
    scene: 'top',
    engine: null,
    gpu: '',
    star: { x: 64, y: 14 },
    glow: 0.6,
    setTier,
  };
  window.__world = api;
  lightApi = api;

  let ticking = false;
  /** the chapter boxes are read once the first frame is painted (a layout read before it stalls it) */
  let measured = false;
  function update() {
    ticking = false;
    if (!measured) {
      measured = true;
      measure();
    }
    const p = progressAt(window.scrollY);
    api.progress = p;
    const scene = nearestScene(p);
    if (scene !== api.scene) {
      api.scene = scene;
      html.dataset.worldScene = scene;
    }
    if (api.tier === 'off' || !api.engine) showPoster(scene);
    if (!live) stationLight(scene);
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
      measured = true;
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
  let detected: Detected | null = null;
  /** the 3D is on screen and publishes the light itself */
  let live = false;
  /** a burst asked for before the 3D was up (replayed as it appears, if recent) */
  let earlyBurst = { strength: 0, at: -1e9 };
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
        scale: detected && detected.tier === tier ? detected.scale : 1,
        locked: !!detected?.forced,
        progress: () => api.progress,
        onReady() {
          root!.classList.add('is-live');
          live = true;
          html.dataset.worldReady = 'live';
          window.dispatchEvent(new CustomEvent('world:ready', { detail: { tier: api.tier } }));
          // the world arrives with the burst a title asked for while it was loading
          if (performance.now() - earlyBurst.at < 2500) api.engine?.burst(earlyBurst.strength);
        },
        onLight(l) {
          if (live) setLight(l.glow, l.x, l.y);
        },
        onTier(next) {
          if (next === 'off') goOff();
          announceTier(next);
        },
        onDowngrade(q) {
          if (!detected?.forced) writeMemory({ tier: q.tier, scale: q.scale, gpu: api.gpu });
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
    live = false;
    html.dataset.worldReady = 'still';
    stationLight(api.scene);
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

  // first paint first: the chapter boxes (a full layout) are measured right after it
  if (isScene(root.dataset.scene)) api.scene = root.dataset.scene as StationId;
  html.dataset.worldScene = api.scene;
  requestAnimationFrame(() =>
    setTimeout(() => {
      if (!measured) update();
    }, 0),
  );

  // the UI throws sand into the world (only the live 3D answers; reduced motion never)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let lastPulse = 0;
  document.addEventListener('world:pulse', (e) => {
    const d = (e as CustomEvent<{ x?: number; y?: number; strength?: number }>).detail;
    if (!d || typeof d.x !== 'number' || typeof d.y !== 'number' || reduced.matches) return;
    const now = performance.now();
    if (now - lastPulse < 90) return;
    lastPulse = now;
    api.engine?.pulse(d.x, d.y, d.strength ?? 1);
  });
  document.addEventListener('world:burst', (e) => {
    if (reduced.matches) return;
    const strength = Math.min(1, Math.max(0, (e as CustomEvent<{ strength?: number }>).detail?.strength ?? 0.6));
    if (live && api.engine) api.engine.burst(strength);
    else earlyBurst = { strength: Math.max(strength, performance.now() - earlyBurst.at < 2500 ? earlyBurst.strength : 0), at: performance.now() };
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onLayout, { passive: true });
  window.addEventListener('load', onLayout);
  if ('ResizeObserver' in window) new ResizeObserver(onLayout).observe(document.body);
  portrait.addEventListener?.('change', () => {
    shown = null;
    if (api.tier === 'off' || !api.engine) showPoster(api.scene);
    if (!live) stationLight(api.scene);
  });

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
    detected = detectTier();
    api.gpu = detected.gpu;
    announceTier(detected.tier);
    if (api.tier === 'off') {
      html.dataset.worldReady = 'still';
      shown = null;
      showPoster(api.scene);
    } else {
      void loadEngine();
    }
    if (query.has('debug')) void import('./debug').then((m) => m.mountDebug(api));
  });
}

boot();
