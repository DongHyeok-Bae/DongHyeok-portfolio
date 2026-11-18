// 3D world — shared settings. No three.js import here: this file is part of the
// small bootstrap that runs on first paint.

export type Tier = 'high' | 'mid' | 'low' | 'off';
export const TIER_ORDER: Tier[] = ['high', 'mid', 'low', 'off'];

/**
 * Scene stations along the climb, as progress 0..1.
 * Chapters of the page (`[data-chapter="<id>"]`) are pinned to these values;
 * `river` and `summit` have no section of their own.
 */
export const SCENE_P = {
  top: 0,
  work: 0.16,
  path: 0.3,
  craft: 0.44,
  proof: 0.57,
  river: 0.68,
  magno: 0.78,
  summit: 0.895,
  contact: 1,
} as const;

export type SceneId = keyof typeof SCENE_P;

/** Scenes that have a still image in /public/world/<id>.webp */
export const POSTER_SCENES: SceneId[] = [
  'top',
  'work',
  'path',
  'craft',
  'proof',
  'river',
  'magno',
  'summit',
  'contact',
];

export interface TierSpec {
  /** device-pixel-ratio cap */
  dpr: number;
  /** MSAA samples of the scene target */
  msaa: number;
  /** bloom mip levels; 0 = no post chain (draw straight to the canvas) */
  bloom: number;
  stars: number;
  /** terrain grid segments [x, z] */
  terrain: [number, number];
  /** sand grains per stair step */
  grains: number;
  /** loose sand tracing the route ahead */
  ribbon: number;
  /** airborne dust near the camera */
  motes: number;
  /** light motes drifting on the river */
  riverMotes: number;
  /** impact rings where falling sand meets the water */
  rings: boolean;
  /** frame rate while scrolling / while idle */
  fps: number;
  idleFps: number;
}

export const TIER_SPEC: Record<Exclude<Tier, 'off'>, TierSpec> = {
  high: {
    dpr: 1.5,
    msaa: 4,
    bloom: 5,
    stars: 4200,
    terrain: [220, 250],
    grains: 640,
    ribbon: 4200,
    motes: 900,
    riverMotes: 1400,
    rings: true,
    fps: 60,
    idleFps: 30,
  },
  mid: {
    dpr: 1,
    msaa: 2,
    bloom: 4,
    stars: 2600,
    terrain: [150, 170],
    grains: 300,
    ribbon: 2200,
    motes: 420,
    riverMotes: 700,
    rings: true,
    fps: 60,
    idleFps: 30,
  },
  low: {
    dpr: 0.75,
    msaa: 0,
    bloom: 0,
    stars: 1400,
    terrain: [96, 110],
    grains: 110,
    ribbon: 900,
    motes: 0,
    riverMotes: 280,
    rings: false,
    fps: 30,
    idleFps: 20,
  },
};

export function isTier(v: unknown): v is Tier {
  return v === 'high' || v === 'mid' || v === 'low' || v === 'off';
}

export function isScene(v: unknown): v is SceneId {
  return typeof v === 'string' && v in SCENE_P;
}
