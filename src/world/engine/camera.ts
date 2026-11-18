// The eye. Progress 0..1 moves a "walker" up the stairs; the camera rides just
// behind and beside it, so the steps being built are ahead and the steps falling
// apart are right below. Values between keys are a smooth spline: the camera never
// stops at a chapter, least of all at the river.
import { PerspectiveCamera, Vector3 } from 'three';
import { SCENE_P as P } from '../config';
import { STAR_DIR, stairPos, terrainH } from './layout';

interface Key {
  p: number;
  /** walker position, in steps */
  w: number;
  /** camera: steps behind the walker, metres to the east of the stairs, metres above them */
  back: number;
  side: number;
  up: number;
  /** look target: steps ahead of the walker, then metres east / up from the stair line */
  la: number;
  ls: number;
  lu: number;
  /** 0..1 how far the gaze is pulled from the target toward the guide star */
  lean: number;
  fov: number;
  /** 0..1 turn to look back down at where we came from */
  glance: number;
  /** 0..1 compose the shot on the guide star: it is placed at a fixed spot of the screen */
  frame: number;
}

// prettier-ignore
const KEYS: Key[] = [
  { p: P.top,     w: 1,   back: 24,  side: 11,  up: 3.0, la: 30, ls: 0,    lu: 2.0,  lean: 0.30, fov: 50, glance: 0, frame: 0 },
  { p: 0.08,      w: 4,   back: 14,  side: 7.5, up: 2.9, la: 22, ls: 0,    lu: 1.5,  lean: 0.25, fov: 50, glance: 0, frame: 0 },
  { p: P.work,    w: 8,   back: 7.5, side: 4.8, up: 2.7, la: 12, ls: -0.6, lu: 0.6,  lean: 0.20, fov: 50, glance: 0, frame: 0 },
  { p: P.path,    w: 15,  back: 7.5, side: 5.0, up: 3.0, la: 13, ls: -0.4, lu: 0.2,  lean: 0.16, fov: 50, glance: 0, frame: 0 },
  { p: P.craft,   w: 22,  back: 7,   side: 4.4, up: 3.2, la: 13, ls: -0.6, lu: -0.8, lean: 0.08, fov: 50, glance: 0, frame: 0 },
  { p: P.proof,   w: 30,  back: 7,   side: 4.8, up: 3.4, la: 12, ls: -1.5, lu: -3.5, lean: 0.0,  fov: 51, glance: 0, frame: 0 },
  { p: P.river,   w: 46,  back: 7.5, side: 5.4, up: 3.6, la: 6,  ls: -3.0, lu: -10,  lean: 0.0,  fov: 54, glance: 0, frame: 0 },
  { p: P.magno,   w: 63,  back: 8,   side: 4.6, up: 3.1, la: 13, ls: -0.5, lu: 1.0,  lean: 0.30, fov: 50, glance: 0, frame: 0 },
  { p: 0.80,      w: 67,  back: 8,   side: 4.5, up: 3.0, la: 14, ls: -0.3, lu: 1.3,  lean: 0.34, fov: 50, glance: 0, frame: 0 },
  { p: P.summit,  w: 90,  back: 8,   side: 4.0, up: 3.0, la: 14, ls: 0,    lu: 1.5,  lean: 0.45, fov: 31, glance: 1, frame: 0 },
  { p: 0.955,     w: 105, back: 8,   side: 3.2, up: 3.1, la: 15, ls: 0,    lu: 1.8,  lean: 0.75, fov: 49, glance: 0, frame: 0 },
  { p: P.contact, w: 113, back: 8.5, side: 2.4, up: 3.4, la: 16, ls: 0,    lu: 2.0,  lean: 1.0,  fov: 54, glance: 0, frame: 1 },
];

const FIELDS = ['w', 'back', 'side', 'up', 'la', 'ls', 'lu', 'lean', 'fov', 'glance', 'frame'] as const;
type Field = (typeof FIELDS)[number];
export type Pose = Record<Field, number>;

function tangent(k: number, f: Field) {
  const a = KEYS[Math.max(k - 1, 0)];
  const b = KEYS[Math.min(k + 1, KEYS.length - 1)];
  return (b[f] - a[f]) / (b.p - a.p);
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
  out.glance = Math.min(1, Math.max(0, out.glance));
  out.lean = Math.min(1, Math.max(0, out.lean));
  out.frame = Math.min(1, Math.max(0, out.frame));
  return out;
}

const pos = new Vector3();
const dir = new Vector3();
const target = new Vector3();
const star = new Vector3(...STAR_DIR);
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Where sand falling from the crumbling steps lands, for the river rings. */
export const GLANCE_TARGET = new Vector3(-1.5, 3.5, -7);

export function applyPose(camera: PerspectiveCamera, pose: Pose, aspect: number, px: number, py: number) {
  const s = pose.w - pose.back;
  const sp = stairPos(Math.max(s, 0));
  const x = (s >= 0 ? sp[0] : 0) + pose.side;
  const z = -s;
  const ground = terrainH(x, z);
  const onStairs = smooth(-6, 5, s);
  const y = Math.max(ground + 1.4, ground + (sp[1] - ground) * onStairs + pose.up);
  pos.set(x, y, z);

  const tp = stairPos(pose.w + pose.la);
  target.set(tp[0] + pose.ls, tp[1] + pose.lu, tp[2]);
  dir.subVectors(target, pos).normalize().lerp(star, pose.lean).normalize();

  const fov = pose.fov * (aspect < 1 ? 1 + (1 - aspect) * 0.5 : 1);
  let yaw = Math.atan2(dir.x, -dir.z);
  let pitch = Math.asin(dir.y);
  if (pose.glance > 0) {
    const g = pose.glance;
    const gx = GLANCE_TARGET.x - pos.x;
    const gy = GLANCE_TARGET.y - pos.y;
    const gz = GLANCE_TARGET.z - pos.z;
    let yawG = Math.atan2(gx, -gz);
    if (yawG < yaw) yawG += Math.PI * 2; // always turn by the east: the moonlit side
    const pitchG = Math.atan2(gy, Math.hypot(gx, gz));
    yaw += (yawG - yaw) * g;
    pitch += (pitchG - pitch) * g;
  }
  // the pointer nudges the view a little: depth you can feel without scrolling
  // The last shot is composed on the star: right of centre and a third down on wide
  // screens, centred and higher on tall ones, so it stays in view at any shape
  // and leaves the middle of the screen to the text.
  if (pose.frame > 0) {
    const tv = Math.tan((fov * Math.PI) / 360);
    const sx = aspect >= 1 ? 0.22 : 0;
    const sy = aspect >= 1 ? 0.3 : 0.46;
    const yawWant = Math.atan2(star.x, -star.z) - Math.atan(sx * tv * aspect);
    const pitchWant = Math.asin(star.y) - Math.atan(sy * tv);
    yaw += (yawWant - yaw) * pose.frame;
    pitch += (pitchWant - pitch) * pose.frame;
  }
  yaw += px * 0.022;
  pitch -= py * 0.014;
  const cp = Math.cos(pitch);
  dir.set(Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp);
  pos.x += Math.cos(yaw) * px * 0.4;
  pos.z += Math.sin(yaw) * px * 0.4;
  pos.y -= py * 0.22;

  camera.position.copy(pos);
  target.copy(pos).add(dir);
  camera.lookAt(target);
  if (Math.abs(camera.fov - fov) > 0.01 || camera.aspect !== aspect) {
    camera.fov = fov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
}
