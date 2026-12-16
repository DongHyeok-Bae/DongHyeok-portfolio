// Per-scene presets, blended by progress so the world drifts with the climb instead of switching:
//   look — exposure, tone curve look, split tone, vignette and bloom, as in a film grade that
//          changes from scene to scene. Written into the shared uniforms (every material sees them,
//          which the lowest tier needs: it grades inside the materials) and into the post chain.
//   fx   — how much dreamsand: the swarm, the light ribbons, the flow, the haze, the god rays.
// Both tables live in config.ts (SCENE_FX), one row per chapter.
import type { IUniform } from 'three';
import { SCENE_FX, SCENE_P, type LookValues, type SceneFx, type StationId } from '../config';

export type Look = LookValues;
export type Fx = Omit<SceneFx, 'look'>;

const BASE: Look = {
  exposure: 1,
  punch: 1.15,
  sat: 1.3,
  split: 0.6,
  vignette: 0.35,
  bloom: 0.9,
  threshold: 0.85,
  knee: 0.6,
  haze: 0.02,
  ca: 0.0028,
};

const STATIONS = (Object.keys(SCENE_P) as StationId[]).sort((a, b) => SCENE_P[a] - SCENE_P[b]);
const KEYS = STATIONS.map((id) => {
  const { look, ...fx } = SCENE_FX[id];
  return { p: SCENE_P[id], look: { ...BASE, ...look } as Look, fx: fx as Fx };
});
const LOOK_FIELDS = Object.keys(BASE) as (keyof Look)[];
const FX_FIELDS = Object.keys(KEYS[0].fx) as (keyof Fx)[];

/** The two stations around p and the smooth blend between them. */
function span(p: number) {
  const q = Math.min(1, Math.max(0, p));
  let k = 0;
  while (k < KEYS.length - 2 && q > KEYS[k + 1].p) k++;
  const a = KEYS[k];
  const b = KEYS[k + 1];
  let t = Math.min(1, Math.max(0, (q - a.p) / (b.p - a.p)));
  t = t * t * (3 - 2 * t);
  return { a, b, t };
}

/** The look at progress p. */
export function lookAt(p: number, out: Look = { ...BASE }): Look {
  const { a, b, t } = span(p);
  for (const f of LOOK_FIELDS) out[f] = a.look[f] + (b.look[f] - a.look[f]) * t;
  return out;
}

/** How much dreamsand at progress p. */
export function fxAt(p: number, out: Fx = { ...KEYS[0].fx }): Fx {
  const { a, b, t } = span(p);
  for (const f of FX_FIELDS) out[f] = a.fx[f] + (b.fx[f] - a.fx[f]) * t;
  return out;
}

/** The uniforms the look drives; part of the engine's `shared` set (see GRADE_GLSL). */
export function lookUniforms(): Record<string, IUniform> {
  return {
    uExposure: { value: BASE.exposure },
    uPunch: { value: BASE.punch },
    uSat: { value: BASE.sat },
    uSplit: { value: BASE.split },
    uVignette: { value: BASE.vignette },
  };
}

export function applyLook(look: Look, shared: Record<string, IUniform>) {
  shared.uExposure.value = look.exposure;
  shared.uPunch.value = look.punch;
  shared.uSat.value = look.sat;
  shared.uSplit.value = look.split;
  shared.uVignette.value = look.vignette;
}
