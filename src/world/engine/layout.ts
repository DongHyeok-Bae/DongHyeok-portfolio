// Where things are. One set of numbers, used by the CPU (terrain mesh, camera)
// and written into GLSL (river, stairs, light), so the two can never drift apart.
//
// Axes: +x east, +y up, -z north. The stairs start at the origin and climb north
// (-z) toward the guide star. The water surface is y = 0.

export const RUN = 1; // metres of travel per step
export const N_STEPS = 124;
export const R0 = 0.19; // rise per step before the river: low, like a bridge
export const R1 = 0.46; // rise per step after it: it was never about the river
export const S0 = 44;
export const S1 = 68;
export const STEP_W = 3.6;
export const OVERLAP = 0.35;
export const SWAY = 1.6;

// a step's life, in steps relative to the walker
export const LEAD = 12; // solid up to here ahead of the walker
export const SPAN = 9; // …and gathering from loose sand over this many more
export const CRUMBLE_NEAR = 0.5; // behind the walker: begins to fall apart
export const CRUMBLE_FAR = 6.5; // gone
export const WIN_BACK = 8.5;
export const WIN = 32; // steps that carry live grains at any time

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Moon: low in the west-south-west. Raking side light: treads and west faces lit,
// east faces and the slip faces of the dunes dark.
const MOON_AZ = (-112 * Math.PI) / 180;
const MOON_EL = (23 * Math.PI) / 180;
/** Horizontal unit vector (x, z) pointing toward the moon. */
const MOON_H: [number, number] = [Math.sin(MOON_AZ), -Math.cos(MOON_AZ)];

// ── river ────────────────────────────────────────────────────────────────
const RZ0 = -40;
const RK = 6 * Math.sin(1.7);
export const riverZ = (x: number) => RZ0 + 22 * Math.sin(x / 60) + 6 * Math.sin(x / 23 + 1.7) - RK;
export const riverDz = (x: number) => (22 / 60) * Math.cos(x / 60) + (6 / 23) * Math.cos(x / 23 + 1.7);
export const riverW = (x: number) => 14 + 2.5 * Math.sin(x / 31 + 0.5);
/** Signed distance to the centre line. Positive = south bank side. */
export const riverD = (x: number, z: number) => {
  const s = riverDz(x);
  return (z - riverZ(x)) / Math.sqrt(1 + s * s);
};

// ── value noise (CPU) ────────────────────────────────────────────────────
function h2(ix: number, iy: number) {
  let n = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let fx = x - ix;
  let fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = h2(ix, iy);
  const b = h2(ix + 1, iy);
  const c = h2(ix, iy + 1);
  const d = h2(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** One dune in cross-section: long windward slope, sharp crest, short slip face. */
function duneProfile(t: number) {
  const c = 0.8;
  if (t < c) {
    const p = t / c;
    return 0.45 * p * p * (3 - 2 * p) + 0.55 * p * p;
  }
  const q = (t - c) / (1 - c);
  return 1 - q * q * (3 - 2 * q);
}

function dunes(x: number, z: number) {
  const warp = vnoise(x / 130 + 3.1, z / 130 - 7.7) * 2 - 1;
  const warp2 = vnoise(x / 47 - 11.3, z / 47 + 5.9) * 2 - 1;
  // big transverse dunes, crests running roughly north-east
  const a1 = (x * 0.83 + z * 0.56) / 96 + warp * 1.15 + 0.31;
  const t1 = a1 - Math.floor(a1);
  // sharp crests cannot be drawn by the coarse far grid: round them off out there
  const soft = smooth(170, 400, Math.hypot(x, z + 40));
  const r1 = duneProfile(t1) * (1 - soft) + (0.5 - 0.5 * Math.cos(Math.PI * 2 * t1)) * soft;
  const amp1 = 17 * (0.3 + 0.7 * vnoise(x / 270 + 40, z / 270 + 12));
  // smaller dunes riding on them; too fine for the coarse far grid, so they fade out
  const a2 = (x * 0.94 - z * 0.34) / 33 + warp * 1.7 + warp2 * 0.8;
  const r2 = duneProfile(a2 - Math.floor(a2));
  const fine = 1 - smooth(200, 480, Math.hypot(x, z + 40));
  return r1 * amp1 + (r2 * 3.1 * (0.35 + 0.65 * r1) + vnoise(x / 8.5, z / 8.5) * 0.3) * fine;
}

/** Ground height in metres. Below 0 is river bed. */
export function terrainH(x: number, z: number) {
  const shore = Math.abs(riverD(x, z)) - riverW(x);
  if (shore < 0) return Math.max(shore * 0.22, -1.3);
  const beach = 3.4 * (1 - Math.exp((-shore * 0.06) / 3.4));
  const valley = smooth(2, 40, shore);
  const corridor = smooth(5, 19, Math.hypot(x * 0.85, (z - 1) * 0.55));
  const far = 1 + 1.3 * smooth(220, 700, Math.hypot(x, z + 40));
  let d = dunes(x, z) * valley * (0.1 + 0.9 * corridor) * far;
  // Keep a lane open toward the moon so the foot of the stairs, and the child, stand in its light.
  const along = x * MOON_H[0] + (z - 2) * MOON_H[1];
  if (along > -20 && along < 150) {
    const across = Math.abs(-x * MOON_H[1] + (z - 2) * MOON_H[0]);
    const inside = 1 - smooth(9 + 0.22 * Math.max(along, 0), 26 + 0.4 * Math.max(along, 0), across);
    const cap = 0.3 + 0.3 * Math.max(along, 0);
    if (d > cap) d += (cap - d) * inside * (1 - smooth(110, 150, along));
  }
  return beach + d;
}

// ── stairs ───────────────────────────────────────────────────────────────
export const Y_FOOT = terrainH(0, 0) - 0.04;

export function stairRise(s: number) {
  const t = Math.min(1, Math.max(0, (s - S0) / (S1 - S0)));
  return R0 * s + (R1 - R0) * ((S1 - S0) * (t * t * t - 0.5 * t * t * t * t) + Math.max(s - S1, 0));
}
/** Point on the stair line after `s` steps (continuous). */
export function stairPos(s: number): [number, number, number] {
  return [SWAY * Math.sin(s * 0.05) * smooth(0, 24, s), Y_FOOT + stairRise(s), -s * RUN];
}

/** Direction to the guide star: due north, at the slope of the last flight. */
export const STAR_EL = Math.atan2(R1, RUN);
export const STAR_DIR: [number, number, number] = [0, Math.sin(STAR_EL), -Math.cos(STAR_EL)];
export const MOON_DIR: [number, number, number] = [MOON_H[0] * Math.cos(MOON_EL), Math.sin(MOON_EL), MOON_H[1] * Math.cos(MOON_EL)];
/** Wind blows east-north-east, low over the sand. */
export const WIND: [number, number] = [0.92, -0.39];

/** The child sits on the front edge of the first step. y is the height of the seat. */
export const CHILD_POS: [number, number, number] = [0.9, Y_FOOT + stairRise(1), 0.36];

const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

/** The same layout, for shaders. */
export const LAYOUT_GLSL = /* glsl */ `
#define RUN ${f(RUN)}
#define N_STEPS ${f(N_STEPS)}
#define R0 ${f(R0)}
#define R1 ${f(R1)}
#define S0 ${f(S0)}
#define S1 ${f(S1)}
#define STEP_W ${f(STEP_W)}
#define OVERLAP ${f(OVERLAP)}
#define BLOCK_D ${f(RUN + OVERLAP)}
#define SWAY ${f(SWAY)}
#define Y_FOOT ${Y_FOOT.toFixed(4)}
#define LEAD ${f(LEAD)}
#define SPAN ${f(SPAN)}
#define CRUMBLE_NEAR ${f(CRUMBLE_NEAR)}
#define CRUMBLE_FAR ${f(CRUMBLE_FAR)}
#define WIN_BACK ${f(WIN_BACK)}
#define WIN ${f(WIN)}
const vec2 WIND = vec2(${f(WIND[0])}, ${f(WIND[1])});

float riverZ(float x){ return ${f(RZ0)} + 22.0*sin(x/60.0) + 6.0*sin(x/23.0+1.7) - ${RK.toFixed(5)}; }
float riverDz(float x){ return (22.0/60.0)*cos(x/60.0) + (6.0/23.0)*cos(x/23.0+1.7); }
float riverW(float x){ return 14.0 + 2.5*sin(x/31.0+0.5); }
float riverD(vec2 xz){ float s = riverDz(xz.x); return (xz.y - riverZ(xz.x)) * inversesqrt(1.0 + s*s); }

float stairRise(float s){
  float t = clamp((s - S0)/(S1 - S0), 0.0, 1.0);
  return R0*s + (R1 - R0)*((S1 - S0)*(t*t*t - 0.5*t*t*t*t) + max(s - S1, 0.0));
}
vec3 stairPos(float s){
  return vec3(SWAY*sin(s*0.05)*smoothstep(0.0, 24.0, s), Y_FOOT + stairRise(s), -s*RUN);
}
// how far a step has gathered (0 loose sand .. 1 solid) and fallen apart (0 .. 1 gone)
// (the last steps never set: the stairs do not end, they are still being made)
float stepBuilt(float i, float walker){
  return (1.0 - smoothstep(walker + LEAD, walker + LEAD + SPAN, i))*(1.0 - 0.75*smoothstep(N_STEPS - 13.0, N_STEPS - 4.0, i));
}
// (the first step stays: the child sits on it)
float stepCrumbled(float i, float walker){ return (1.0 - smoothstep(walker - CRUMBLE_FAR, walker - CRUMBLE_NEAR, i))*step(0.5, i); }

// A step is a block of tamped sand. l = (across, down from the tread (<= 0), along) in metres.
float stepThick(float i){ return 0.95 + 0.5*hash11(i*3.17 + 0.3); }
vec3 stepToWorld(float i, vec3 l){
  vec3 a = stairPos(i), c = stairPos(i + 1.0);
  float yaw = -atan(c.x - a.x, RUN);
  float cs = cos(yaw), sn = sin(yaw);
  vec3 centre = vec3((a.x + c.x)*0.5, c.y, -(i + 0.5)*RUN - OVERLAP*0.5);
  return centre + vec3(l.x*cs + l.z*sn, l.y, -l.x*sn + l.z*cs);
}
vec3 stepDirToWorld(float i, vec3 n){
  vec3 a = stairPos(i), c = stairPos(i + 1.0);
  float yaw = -atan(c.x - a.x, RUN);
  float cs = cos(yaw), sn = sin(yaw);
  return vec3(n.x*cs + n.z*sn, n.y, -n.x*sn + n.z*cs);
}
`;
