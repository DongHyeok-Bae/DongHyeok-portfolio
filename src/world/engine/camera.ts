// The eye. Progress 0..1 moves a "walker" up the stairs; the camera flies round it. Each station
// of the climb (config.ts SCENE_P) has a shot, and values between keys are a smooth spline, so the
// camera never stops at a chapter, least of all at the flow.
//
// A shot is the camera placed round the walker in plan (distance, and an angle: 0 behind, 90 to
// the east, 180 ahead), at a height over the stairs (or the sand) beneath it, looking at a point on
// the stair line, pulled toward the guide star by `lean`. Placing it by angle means a change of
// angle between two keys is an arc round the walker (an orbit), not a cut across.
//
// Signature moves:
//   top      a high crane shot behind the foot of the stairs: the child, the climb, the star
//   river    the camera dives off the stairs and skims low over the gold flow, turning west to look
//            along it under the stairs (a bridge of sand overhead) toward the low moon, then climbs out
//   summit   it swings out ahead of the walker, rises and looks back down the whole climb
//   contact  it swings back behind and tilts up to the guide star
//
// What moves with the scroll speed (engine.ts): the field of view widens a little (fovKick) and the
// camera banks into its turns (roll, under 3°). Stills have neither.
import { PerspectiveCamera, Vector3 } from 'three';
import { POINTER_TILT_DEG, SCENE_P as P } from '../config';
import { STAR_DIR, stairPos, terrainH } from './layout';

interface Key {
  p: number;
  /** walker position, in steps */
  w: number;
  /** camera: distance from the walker in plan (m) and angle round it (degrees: 0 behind, 90 east, 180 ahead) */
  dist: number;
  az: number;
  /** metres above the stairs beneath the camera (or the sand, off the stairs) */
  up: number;
  /** look target: steps ahead of the walker (negative: back down the stairs), then metres east / up */
  la: number;
  ls: number;
  lu: number;
  /** 0..1 how far the gaze is pulled from the target toward the guide star */
  lean: number;
  fov: number;
  /** 0..1 compose the shot on the guide star: it is placed at a fixed spot of the screen */
  frame: number;
}

// prettier-ignore
const KEYS: Key[] = [
  // top: crane shot from behind and east of the foot, over the near dunes
  { p: P.top,      w: 1,   dist: 27,  az: 24,  up: 7.5,  la: 24,  ls: 0,    lu: 1.0,  lean: 0.3,  fov: 47, frame: 0 },
  { p: 0.065,      w: 4,   dist: 15,  az: 30,  up: 3.8,  la: 20,  ls: 0,    lu: 1.2,  lean: 0.25, fov: 49, frame: 0 },
  // magno: close behind the walker, the stairs ahead under the sky
  { p: P.magno,    w: 8,   dist: 9,   az: 33,  up: 2.7,  la: 12,  ls: -0.6, lu: 0.6,  lean: 0.2,  fov: 50, frame: 0 },
  // clients: wider and lower to the east: the ribbons round the stairs against the sky
  { p: P.clients,  w: 15,  dist: 10.5,az: 50,  up: 1.6,  la: 12,  ls: -0.4, lu: 1.0,  lean: 0.16, fov: 51, frame: 0 },
  // products: up again, the flow ahead
  { p: P.products, w: 23,  dist: 9,   az: 34,  up: 3.6,  la: 13,  ls: -0.8, lu: -1.0, lean: 0.06, fov: 50, frame: 0 },
  // the dive: out east of the stairs, high, looking down on the flow ahead
  { p: 0.445,      w: 32,  dist: 15,  az: 64,  up: 1.2,  la: 9,   ls: -7,   lu: -7.5, lean: 0,    fov: 53, frame: 0 },
  // river: skimming the flow east of the stairs, looking west along it under the stairs (a bridge
  // of sand overhead), the moon low ahead
  { p: P.river,    w: 41,  dist: 21,  az: 94,  up: -6.9, la: -6,  ls: -45,  lu: 1.5,  lean: 0,    fov: 56, frame: 0 },
  // climbing out
  { p: 0.555,      w: 51,  dist: 14,  az: 62,  up: 0.2,  la: 12,  ls: -2,   lu: 0.5,  lean: 0.1,  fov: 53, frame: 0 },
  { p: P.research, w: 60,  dist: 9.5, az: 38,  up: 3.0,  la: 13,  ls: -0.5, lu: 0.6,  lean: 0.24, fov: 50, frame: 0 },
  // build: low and close, looking up the steep flight
  { p: P.build,    w: 70,  dist: 8.5, az: 54,  up: 1.2,  la: 10,  ls: -0.3, lu: 1.6,  lean: 0.2,  fov: 51, frame: 0 },
  { p: P.proof,    w: 80,  dist: 9.5, az: 30,  up: 3.8,  la: 14,  ls: -0.2, lu: 0.8,  lean: 0.34, fov: 50, frame: 0 },
  // the swing out: east, rising
  { p: 0.83,       w: 85,  dist: 12,  az: 64,  up: 5.5,  la: 7,   ls: -1.5, lu: -0.5, lean: 0.1,  fov: 49, frame: 0 },
  { p: 0.865,      w: 89.5,dist: 15,  az: 100, up: 8.5,  la: -9,  ls: -1.5, lu: 0,    lean: 0,    fov: 52, frame: 0 },
  // summit: out ahead of the walker and high, looking back down the climb: the top steps, the gold
  // flow far below, the horizon along the top of the frame
  { p: P.summit,   w: 94,  dist: 17,  az: 136, up: 9.5,  la: -40, ls: -2,   lu: 10,   lean: 0,    fov: 56, frame: 0 },
  // swinging back: across the top of the stairs, west, toward the moon
  { p: 0.955,      w: 104, dist: 12,  az: 92,  up: 5,    la: 3,   ls: -34,  lu: 6,    lean: 0.15, fov: 50, frame: 0 },
  // contact: behind again, tilted up to the guide star
  { p: P.contact,  w: 113, dist: 8.5, az: 18,  up: 3.4,  la: 16,  ls: 0,    lu: 2.0,  lean: 1.0,  fov: 54, frame: 1 },
];

const FIELDS = ['w', 'dist', 'az', 'up', 'la', 'ls', 'lu', 'lean', 'fov', 'frame'] as const;
type Field = (typeof FIELDS)[number];
export type Pose = Record<Field, number>;

/** Tangent for the spline at key k (monotone: flat at a key that is a peak or a trough). */
function tangent(k: number, f: Field) {
  const a = KEYS[Math.max(k - 1, 0)];
  const c = KEYS[k];
  const b = KEYS[Math.min(k + 1, KEYS.length - 1)];
  const d0 = (c[f] - a[f]) / Math.max(c.p - a.p, 1e-6);
  const d1 = (b[f] - c[f]) / Math.max(b.p - c.p, 1e-6);
  if (k === 0) return d1;
  if (k === KEYS.length - 1) return d0;
  // a key where the value turns back (the dive, the swing out) is held there for a moment
  if (d0 * d1 <= 0) return 0;
  // otherwise the harmonic mean: no overshoot between keys (Fritsch–Carlson)
  return (2 * d0 * d1) / (d0 + d1);
}

export function poseAt(p: number, out: Pose): Pose {
  const q = Math.min(1, Math.max(0, p));
  let k = 0;
  while (k < KEYS.length - 2 && q > KEYS[k + 1].p) k++;
  const a = KEYS[k];
  const b = KEYS[k + 1];
  const h = b.p - a.p;
  const t = (q - a.p) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  const h00 = 2 * t3 - 3 * t2 + 1;
  const h10 = t3 - 2 * t2 + t;
  const h01 = -2 * t3 + 3 * t2;
  const h11 = t3 - t2;
  for (const f of FIELDS) {
    out[f] = h00 * a[f] + h10 * h * tangent(k, f) + h01 * b[f] + h11 * h * tangent(k + 1, f);
  }
  out.lean = Math.min(1, Math.max(0, out.lean));
  out.frame = Math.min(1, Math.max(0, out.frame));
  return out;
}

/** What the scroll adds to a shot (engine.ts); all zero for a still. */
export interface Motion {
  /** extra field of view, degrees */
  fovKick: number;
  /** bank about the view axis, radians (positive: banks left, the horizon tilts clockwise) */
  roll: number;
  /** pointer, -1..1 (spring-smoothed by the engine; 0 for touch and reduced motion) */
  px: number;
  py: number;
}

const TILT = (POINTER_TILT_DEG * Math.PI) / 180;
const pos = new Vector3();
const dir = new Vector3();
const target = new Vector3();
const star = new Vector3(...STAR_DIR);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** max(x, lo), with a rounded corner (so the camera eases over a dune instead of bumping). */
const softAbove = (x: number, lo: number, k = 0.8) => {
  const d = (x - lo) / k;
  return d > 8 ? x : lo + k * Math.log1p(Math.exp(d));
};

/** Camera position for a pose, without the pointer (also used to measure the yaw for the bank). */
function place(pose: Pose) {
  const az = (pose.az * Math.PI) / 180;
  const back = pose.dist * Math.cos(az);
  const side = pose.dist * Math.sin(az);
  const s = pose.w - back;
  const sp = stairPos(Math.max(s, 0));
  const x = (s >= 0 ? sp[0] : 0) + side;
  const z = -s;
  const ground = Math.max(terrainH(x, z), 0); // (over the flow: its surface)
  const onStairs = smooth(-6, 5, s);
  const y = softAbove(ground + (sp[1] - ground) * onStairs + pose.up, ground + 1.5);
  pos.set(x, y, z);
}

export function applyPose(camera: PerspectiveCamera, pose: Pose, aspect: number, m: Motion) {
  place(pose);
  const tp = stairPos(Math.max(pose.w + pose.la, 0));
  target.set(tp[0] + pose.ls, tp[1] + pose.lu, tp[2]);
  dir.subVectors(target, pos).normalize().lerp(star, pose.lean).normalize();

  const shotFov = pose.fov * (aspect < 1 ? 1 + (1 - aspect) * 0.5 : 1);
  const fov = shotFov + m.fovKick;
  let yaw = Math.atan2(dir.x, -dir.z);
  let pitch = Math.asin(dir.y);
  // The last shot is composed on the star: right of centre and a third down on wide
  // screens, centred and higher on tall ones, so it stays in view at any shape
  // and leaves the middle of the screen to the text.
  if (pose.frame > 0) {
    const tv = Math.tan((shotFov * Math.PI) / 360);
    const sx = aspect >= 1 ? 0.22 : 0;
    const sy = aspect >= 1 ? 0.3 : 0.46;
    const yawWant = Math.atan2(star.x, -star.z) - Math.atan(sx * tv * aspect);
    const pitchWant = Math.asin(star.y) - Math.atan(sy * tv);
    yaw += (yawWant - yaw) * pose.frame;
    pitch += (pitchWant - pitch) * pose.frame;
  }
  // the pointer nudges the view a little (up to POINTER_TILT_DEG each way, fine pointers only:
  // engine.ts): depth you can feel without scrolling
  yaw += m.px * TILT;
  pitch -= m.py * TILT;
  const cp = Math.cos(pitch);
  dir.set(Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp);
  pos.x += Math.cos(yaw) * m.px * 0.4;
  pos.z += Math.sin(yaw) * m.px * 0.4;
  pos.y -= m.py * 0.22;

  camera.position.copy(pos);
  camera.up.set(0, 1, 0);
  target.copy(pos).add(dir);
  camera.lookAt(target);
  if (m.roll) camera.rotateZ(m.roll);
  if (Math.abs(camera.fov - fov) > 0.01 || camera.aspect !== aspect) {
    camera.fov = fov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  return yaw;
}
