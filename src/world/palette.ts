// The world's colours, in one place. No three.js import: World.astro and the bootstrap may read
// the night colour from here too.
//
// Two kinds of entry:
//   HEX     — the design colours (src/styles/tokens.css uses the same values). Display sRGB.
//   SCENE   — what the shaders really use: linear light, already scaled to the right strength
//             for the tone curve in glsl.ts (AgX + a small "look" + a split tone). Several of them
//             were found by running the tone curve backwards from a display target, so that e.g.
//             the zenith really lands on deep indigo and a moonlit dune face on warm gold. The
//             comment after each says what it should look like on screen at the default look.
//
// Palette and mood follow the night scenes and the dreamsand of 'Rise of the Guardians'
// (golds k-means sampled from the poster: #ECD869 #E1BE4C #D5A33B #C28A31 #B86C1E). Colours
// and mood only: no character, no shapes from the film.

export type RGB = readonly [number, number, number];

/** sRGB (0..1) → linear light. */
export const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));

/** '#RRGGBB' → linear RGB, times k. */
export function lin(hex: string, k = 1): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [toLinear(((n >> 16) & 255) / 255) * k, toLinear(((n >> 8) & 255) / 255) * k, toLinear((n & 255) / 255) * k];
}

const mul = (c: RGB, k: number): RGB => [c[0] * k, c[1] * k, c[2] * k];

/** Design colours (display sRGB). */
export const HEX = {
  // night
  abyss: '#050B24',
  night: '#071235', // page and canvas clear colour
  indigo: '#0E1B52',
  royal: '#16276E',
  twilight: '#2A4BA8',
  horizon: '#1F7A99',
  moonHaze: '#8FDDF0',
  moonlight: '#EEF3FF',
  violet: '#A99BFF',
  // dreamsand
  dreamCore: '#FFF4C8',
  dreamGlow: '#FFE39A',
  goldHi: '#FFD36E',
  gold: '#FFC23D',
  amber: '#FFA62B',
  ember: '#F2811D',
  // poster golds
  poster1: '#ECD869',
  poster2: '#E1BE4C',
  poster3: '#D5A33B',
  poster4: '#C28A31',
  poster5: '#B86C1E',
  // sand as a material
  sandLit: '#E9C27A',
  sandShade: '#B8862E',
  // MAGNO chapter accent
  magnoTeal: '#14938A',
} as const;

/**
 * Scene-linear colours for the shaders. Names are the GLSL constant names.
 * Intensities are tuned to the default look (exposure 1, punch 1.15, saturation 1.3).
 */
export const SCENE = {
  // ── sand ──────────────────────────────────────────────────────────────
  /** albedo of the dunes and stairs: a warm, saturated gold (more saturated than #E9C27A: the
   *  tone curve and the cool-neutral moonlight take some colour out again) */
  SAND: lin('#E6AE52'),
  /** darker, deeper sand in hollows and under ripples */
  SAND_DEEP: lin('#B8862E'),
  /** what sand in shadow turns to (≈ #141A40 on screen): indigo, never grey or brown. Added as
   *  its own term, not albedo × ambient, so it stays indigo whatever the sand's colour */
  SAND_SHADOW: [0.0187, 0.0179, 0.0486] as RGB,

  // ── light ─────────────────────────────────────────────────────────────
  /** moonlight: near-neutral, a breath cooler than white. Flat moonlit sand ≈ #79542A (dark gold),
   *  a dune face turned to the moon ≈ #A47B42 */
  MOON_COL: mul(lin('#EEF1FF'), 0.3),
  /** light from the sky dome on things that have an albedo (blue: the night sky) */
  SKY_AMB: [0.02, 0.03, 0.2] as RGB,
  /** the moon disc itself (HDR, blooms into its halo) */
  MOON_DISC: mul(lin('#F4F6FF'), 3.0),
  /** the guide star: gold-white */
  STAR_CORE: mul(lin('#FFF4C8'), 1),
  STAR_HALO: lin('#FFD36E'),

  // ── dreamsand (self-lit gold) ─────────────────────────────────────────
  DREAM_CORE: lin('#FFF4C8'),
  DREAM_GLOW: lin('#FFE39A'),
  DREAM_GOLD: lin('#FFC23D'), // ×1 ≈ #CFA54D, ×3 ≈ #F1D38F, ×10 ≈ #FFF1CC
  DREAM_AMBER: lin('#FFA62B'),
  DREAM_EMBER: lin('#F2811D'),
  /** the flow that crosses the desert (formerly the blue river), and the light it throws */
  FLOW_COL: lin('#FFB938'),
  FLOW_DEEP: [0.012, 0.011, 0.034] as RGB, // the dark between the threads ≈ #0B0D2E
  FLOW_BODY: [0.16, 0.075, 0.012] as RGB, // the broad glow of the current ≈ #6B4410

  // ── glints ────────────────────────────────────────────────────────────
  GLINT_MOON: lin('#E6EEFF'),
  GLINT_GOLD: lin('#FFD98A'),

  // ── sky (analytic gradient in the dome; see sky.ts) ───────────────────
  SKY_ZENITH: [0.0134, 0.0096, 0.0355] as RGB, // ≈ #0C0C34 indigo-violet
  SKY_HIGH: [0.0186, 0.0159, 0.071] as RGB, // ≈ #101A55
  SKY_MID: [0.0247, 0.0233, 0.113] as RGB, // ≈ #16276E royal
  SKY_LOW: [0.0357, 0.0696, 0.203] as RGB, // ≈ #1F4E8A
  SKY_BAND: [0.0372, 0.2568, 0.4135] as RGB, // ≈ #2A8AA8 luminous teal, a thin band on the horizon
  SKY_MOONSIDE: [0.03, 0.11, 0.22] as RGB, // extra glow of the sky on the moon's side
  /** night air: what distant sand fades into. Darker than the horizon band, so dunes stand
   *  as silhouettes against a glowing sky (≈ #0E1A4A) */
  HORIZON: [0.0185, 0.0172, 0.062] as RGB,
  /** Milky Way: blue-violet arms, a warm cream core */
  MW_COOL: lin('#A8B4F0'),
  MW_WARM: lin('#FFE2B0'),

  // ── accents ───────────────────────────────────────────────────────────
  MAGNO_TEAL: lin('#14938A'),
} as const satisfies Record<string, RGB>;

/** Display-space colours used by the grade (after the tone curve). */
export const GRADE = {
  /** what pure black lifts to: deep indigo instead of black (≈ #02030B) */
  SHADOW_LIFT: [0.008, 0.012, 0.045] as RGB,
  /** shadows lean indigo (multiplier, luminance-neutral-ish) */
  SHADOW_TINT: [0.88, 0.94, 1.22] as RGB,
  /** highlights lean gold */
  HIGH_TINT: [1.04, 1.0, 0.86] as RGB,
} as const;

const v3 = (a: RGB) => `vec3(${a.map((n) => n.toFixed(5)).join(', ')})`;

/** The palette as GLSL constants (part of COMMON_GLSL). */
export const PALETTE_GLSL = [
  ...Object.entries(SCENE).map(([k, v]) => `const vec3 ${k} = ${v3(v)};`),
  ...Object.entries(GRADE).map(([k, v]) => `const vec3 GRADE_${k} = ${v3(v)};`),
  // the old name of the river light; the flow is gold now
  'const vec3 RIVER_COL = FLOW_COL;',
].join('\n');

/** The clear colour of the canvas (and the background behind the still image). */
export const CLEAR_HEX = HEX.night;
