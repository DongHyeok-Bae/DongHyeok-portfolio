// 3D world — shared settings. No three.js import here: this file is part of the
// small bootstrap that runs on first paint.

export type Tier = 'high' | 'mid' | 'low' | 'off';
export const TIER_ORDER: Tier[] = ['high', 'mid', 'low', 'off'];

/**
 * Scene stations along the climb, as progress 0..1, in page order.
 * Chapters of the page (`[data-chapter="<id>"]`, ids from src/data/profile.ts homeChapters) are
 * pinned to these values. `river` (the golden dreamsand flow, crossed between products and
 * research) and `summit` have no chapter of their own: a page may mark them with an empty
 * `[data-chapter="river"]` / `[data-chapter="summit"]` block, otherwise they are placed for it.
 */
export const SCENE_P = {
  top: 0,
  magno: 0.13,
  clients: 0.26,
  products: 0.38,
  river: 0.5,
  research: 0.6,
  build: 0.7,
  proof: 0.8,
  summit: 0.9,
  contact: 1,
} as const;

/** A station of the climb (a key of SCENE_P). */
export type StationId = keyof typeof SCENE_P;

/**
 * Chapter ids of the pre-overhaul pages, still used until the assembly step
 * (`<World scene="work" />` on /work/[id]). World.astro maps them to the nearest new scene.
 * As [data-chapter] markers they are ignored (see index.ts).
 */
export const LEGACY_SCENES = {
  work: 'clients',
  path: 'products',
  craft: 'build',
} as const satisfies Record<string, StationId>;
export type LegacySceneId = keyof typeof LEGACY_SCENES;
/** What `<World scene>` accepts: a station, or (until the old pages are gone) a pre-overhaul id. */
export type SceneId = StationId | LegacySceneId;

/** Scenes that have a still image in /public/world/<id>.webp (all of them). */
export const POSTER_SCENES: StationId[] = [
  'top',
  'magno',
  'clients',
  'products',
  'river',
  'research',
  'build',
  'proof',
  'summit',
  'contact',
];

export interface TierSpec {
  /** device-pixel-ratio cap the tier starts at */
  dpr: number;
  /** highest device-pixel-ratio the tier may climb to when frames have room to spare */
  dprMax: number;
  /** lowest resolution scale (× dpr) the governor goes to before it drops a tier */
  minScale: number;
  /** MSAA samples of the scene target */
  msaa: number;
  /** bloom mip levels; 0 = no post chain (draw straight to the canvas) */
  bloom: number;
  /** radial chromatic aberration in the post chain */
  ca: boolean;
  /** face size of the baked sky cube (Milky Way, dust, faint stars) */
  skyCube: number;
  /** bright stars drawn live (spectral colours, twinkle) */
  stars: number;
  /** gold shooting stars that may be in the sky at once */
  shooting: number;
  /**
   * Heightfield texels across [near, far]. The near level covers the climb and what is seen
   * from it (320 m square), the far level the desert out to the horizon (1600 m square).
   * Baked once in a Worker from layout.terrainH (see heightfield.ts).
   */
  height: [number, number];
  /** terrain clipmap: grid cells along a side of each ring, and the finest cell size (m) */
  clipCells: number;
  clipCell: number;
  /** wind-ripple normal map size (shallow and steep ripples share one texture) */
  ripple: number;
  /** glitter layers on the sand (1 or 2), and whether glints twinkle as the view moves */
  glitter: number;
  twinkle: boolean;
  /** sand grains per stair step */
  grains: number;
  /** loose sand tracing the route ahead */
  ribbon: number;
  /** airborne dust near the camera */
  motes: number;
  /**
   * GPGPU dreamsand (dreamsand.ts): the swarm is simulated in an n × n texture (curl noise,
   * drawn to the steps being built, the crumbling steps, the light ribbons and the guide star).
   * 0 = no simulation: only the analytic grains of the stairs and the flow.
   */
  dream: number;
  /** of the swarm, how many are also drawn as large soft puffs (volume) */
  puffs: number;
  /** golden light ribbons (most shown at once) and points along the drawn part of each */
  ribbons: number;
  ribbonPts: number;
  /** moving gold point lights at the ribbon heads that wash over dunes and steps (≤ 4) */
  dreamLights: number;
  /** the gold dreamsand flow (once the river): grains riding it, soft puffs above it */
  flowGrains: number;
  flowPuffs: number;
  /** golden haze along the stairs: curtains on each side (0 = none) */
  haze: number;
  /** faint god rays from the guide star near the top (post chain) */
  rays: boolean;
  /** dreamsand grains the child on the first step is made of */
  childGrains: number;
  /** gold sparks the UI can throw into the world ('world:pulse', 'world:burst'; engine/link.ts) */
  sparks: number;
  /** frame rate while scrolling / while idle */
  fps: number;
  idleFps: number;
}

export const TIER_SPEC: Record<Exclude<Tier, 'off'>, TierSpec> = {
  high: {
    dpr: 1.5,
    dprMax: 1.5,
    minScale: 0.72,
    msaa: 4,
    bloom: 6,
    ca: true,
    skyCube: 1024,
    stars: 900,
    shooting: 3,
    height: [1024, 512],
    clipCells: 96,
    clipCell: 0.4,
    ripple: 1024,
    glitter: 2,
    twinkle: true,
    grains: 640,
    ribbon: 4200,
    motes: 900,
    dream: 192,
    puffs: 520,
    ribbons: 8,
    ribbonPts: 220,
    dreamLights: 4,
    flowGrains: 9000,
    flowPuffs: 90,
    haze: 2,
    rays: true,
    childGrains: 2600,
    sparks: 220,
    fps: 60,
    idleFps: 30,
  },
  mid: {
    dpr: 1,
    dprMax: 1.25,
    minScale: 0.8,
    msaa: 2,
    bloom: 5,
    ca: false,
    skyCube: 768,
    stars: 600,
    shooting: 2,
    height: [512, 512],
    clipCells: 64,
    clipCell: 0.6,
    ripple: 512,
    glitter: 1,
    twinkle: true,
    grains: 300,
    ribbon: 2200,
    motes: 420,
    dream: 64,
    puffs: 180,
    ribbons: 4,
    ribbonPts: 160,
    dreamLights: 2,
    flowGrains: 4200,
    flowPuffs: 40,
    haze: 1,
    rays: false,
    childGrains: 1500,
    sparks: 150,
    fps: 60,
    idleFps: 30,
  },
  low: {
    dpr: 0.75,
    dprMax: 0.75,
    minScale: 0.85,
    msaa: 0,
    bloom: 0,
    ca: false,
    skyCube: 512,
    stars: 320,
    shooting: 1,
    height: [512, 256],
    clipCells: 48,
    clipCell: 0.8,
    ripple: 256,
    glitter: 1,
    twinkle: false,
    grains: 110,
    ribbon: 900,
    motes: 0,
    dream: 0,
    puffs: 0,
    ribbons: 2,
    ribbonPts: 110,
    dreamLights: 1,
    flowGrains: 1600,
    flowPuffs: 0,
    haze: 0,
    rays: false,
    childGrains: 800,
    sparks: 90,
    fps: 30,
    idleFps: 20,
  },
};

/** The post look (see engine/look.ts and GRADE_GLSL in engine/glsl.ts). */
export interface LookValues {
  /** scene exposure before the tone curve */
  exposure: number;
  /** look on the AgX sigmoid: >1 deepens the darks */
  punch: number;
  /** look saturation */
  sat: number;
  /** strength of the split tone (indigo shadows, gold highlights) */
  split: number;
  /** darker corners, 0..1 */
  vignette: number;
  /** bloom strength, luminance threshold and its soft knee */
  bloom: number;
  threshold: number;
  knee: number;
  /** a faint glow of everything (dreamy), on top of the thresholded bloom */
  haze: number;
  /** radial chromatic aberration at the corners (high tier only) */
  ca: number;
}

/** How much dreamsand each chapter gets. Blended by progress between stations (engine/look.ts fxAt). */
export interface SceneFx {
  /** share of the GPGPU dreamsand swarm that is awake, 0..1 */
  dream: number;
  /** light ribbons shown (fractional: the next one is fading in); the tier caps it (TierSpec.ribbons) */
  ribbons: number;
  /** brightness of the ribbons and of the lights their heads throw */
  glow: number;
  /** brightness of the gold flow */
  flow: number;
  /** golden haze along the stairs */
  haze: number;
  /** god rays from the guide star, 0..1 (high tier) */
  rays: number;
  /** 0..1: ribbons and swarm are drawn up to the guide star */
  converge: number;
  /** 0..1: a touch of MAGNO teal in the streams (the MAGNO chapter only) */
  teal: number;
  /** post look overrides for this station (the rest is look.ts BASE) */
  look: Partial<LookValues>;
}

/**
 * Per chapter: calm at the top (one stream), building up through magno, clients and products,
 * the flow at its brightest where the stairs cross it, stronger again through research, build and
 * proof, and at the summit and contact every stream converges on the guide star.
 */
// prettier-ignore
export const SCENE_FX: Record<StationId, SceneFx> = {
  top:      { dream: 0.22, ribbons: 1,   glow: 0.85, flow: 0.75, haze: 0.35, rays: 0,    converge: 0,    teal: 0,
              look: { exposure: 1.0, bloom: 0.85 } },
  magno:    { dream: 0.38, ribbons: 2,   glow: 0.95, flow: 0.8,  haze: 0.5,  rays: 0,    converge: 0,    teal: 0.55,
              look: { exposure: 1.02, bloom: 0.9 } },
  clients:  { dream: 0.52, ribbons: 3,   glow: 1.0,  flow: 0.9,  haze: 0.6,  rays: 0,    converge: 0,    teal: 0,
              look: { exposure: 1.02, bloom: 0.95 } },
  products: { dream: 0.66, ribbons: 4,   glow: 1.05, flow: 1.05, haze: 0.7,  rays: 0,    converge: 0,    teal: 0,
              look: { exposure: 1.04, bloom: 1.0 } },
  river:    { dream: 0.78, ribbons: 5,   glow: 1.0,  flow: 1.3,  haze: 0.45, rays: 0,    converge: 0,    teal: 0,
              look: { exposure: 1.02, bloom: 1.0, threshold: 0.85, haze: 0.022, sat: 1.35 } },
  research: { dream: 0.9,  ribbons: 6,   glow: 1.15, flow: 1.0,  haze: 0.8,  rays: 0,    converge: 0,    teal: 0,
              look: { exposure: 1.02, bloom: 1.05 } },
  build:    { dream: 1.0,  ribbons: 7,   glow: 1.2,  flow: 0.9,  haze: 0.85, rays: 0,    converge: 0.05, teal: 0,
              look: { exposure: 1.02, bloom: 1.05 } },
  proof:    { dream: 1.0,  ribbons: 8,   glow: 1.25, flow: 0.85, haze: 0.9,  rays: 0.15, converge: 0.15, teal: 0,
              look: { exposure: 1.04, bloom: 1.08 } },
  summit:   { dream: 0.92, ribbons: 8,   glow: 1.3,  flow: 0.8,  haze: 0.7,  rays: 0.8,  converge: 0.6,  teal: 0,
              look: { exposure: 1.0, bloom: 1.15, threshold: 0.75, haze: 0.028 } },
  contact:  { dream: 0.85, ribbons: 8,   glow: 1.35, flow: 0.8,  haze: 0.5,  rays: 1,    converge: 1,    teal: 0,
              look: { exposure: 0.98, bloom: 1.2, threshold: 0.72, haze: 0.03, vignette: 0.4 } },
};

/** How long a downgrade the governor had to make is remembered (localStorage). */
export const QUALITY_MEMORY_MS = 30 * 60 * 1000;

/**
 * The world's light on the UI at each station, when there is no live 3D to measure it (tier off,
 * reduced motion, before the engine is up): what index.ts publishes as --world-glow and
 * --world-star-x/-y. Measured from the camera keys (engine link.ts lightOf, no pointer, no burst):
 * x, y on a 16:9 screen and px, py on a 9:16 one, in % (off screen: the edge point toward the star).
 */
// prettier-ignore
export const STATION_LIGHT: Record<StationId, { glow: number; x: number; y: number; px: number; py: number }> = {
  top:      { glow: 0.35, x: 58.7,  y: 9,    px: 71.8,  py: 17.4 },
  magno:    { glow: 0.42, x: 60.1,  y: 17.9, px: 75.2,  py: 24.6 },
  clients:  { glow: 0.48, x: 67.4,  y: 22.3, px: 93.6,  py: 28.1 },
  products: { glow: 0.47, x: 63.7,  y: 0,    px: 85.5,  py: 9.1 },
  river:    { glow: 0.47, x: 100,   y: 26.4, px: 100,   py: 26.4 },
  research: { glow: 0.68, x: 66.1,  y: 34.6, px: 90.4,  py: 37.8 },
  build:    { glow: 0.71, x: 72.6,  y: 45,   px: 100,   py: 46.5 },
  proof:    { glow: 0.76, x: 59.6,  y: 40.7, px: 74,    py: 42.6 },
  summit:   { glow: 0.76, x: 100,   y: 40,   px: 100,   py: 40 },
  contact:  { glow: 0.94, x: 60.1,  y: 34.3, px: 50,    py: 27 },
};

/** Most the pointer turns the camera (degrees of yaw and of pitch), fine pointers only. */
export const POINTER_TILT_DEG = 1.5;

export function isTier(v: unknown): v is Tier {
  return v === 'high' || v === 'mid' || v === 'low' || v === 'off';
}

export function isScene(v: unknown): v is StationId {
  return typeof v === 'string' && Object.prototype.hasOwnProperty.call(SCENE_P, v);
}

/** A scene id, or a pre-overhaul chapter id mapped to its nearest new scene. */
export function resolveScene(v: unknown): StationId | null {
  if (isScene(v)) return v;
  if (typeof v === 'string' && Object.prototype.hasOwnProperty.call(LEGACY_SCENES, v)) {
    return LEGACY_SCENES[v as LegacySceneId];
  }
  return null;
}
