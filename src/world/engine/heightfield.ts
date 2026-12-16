// The dunes, baked into textures (heightbake.ts) in a Worker, and how shaders read them.
// The terrain (terrain.ts) is drawn from these: displaced in the vertex shader, with normals,
// moon shadows, crests and hollows per pixel. Camera and child keep calling layout.terrainH.
import {
  ClampToEdgeWrapping,
  DataTexture,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  RGBAFormat,
  UnsignedByteType,
  type IUniform,
} from 'three';
import { bakeHeightfield, HF_FAR, HF_NEAR, type BakedField, type BakedLevel } from './heightbake';

export interface Heightfield {
  near: { hf: DataTexture; aux: DataTexture };
  far: { hf: DataTexture; aux: DataTexture };
  /** how long the bake took (ms, in the worker or on the main thread) */
  ms: number;
  worker: boolean;
  dispose(): void;
}

function levelTextures(l: BakedLevel, anisotropy: number) {
  const make = (mips: (Uint16Array | Uint8Array)[], half: boolean) => {
    const t = new DataTexture(mips[0], l.n, l.n, RGBAFormat, half ? HalfFloatType : UnsignedByteType);
    t.mipmaps = mips.map((data, i) => ({ data, width: Math.max(1, l.n >> i), height: Math.max(1, l.n >> i) })) as never;
    t.generateMipmaps = false;
    t.minFilter = LinearMipmapLinearFilter;
    t.magFilter = LinearFilter;
    t.wrapS = t.wrapT = ClampToEdgeWrapping;
    t.anisotropy = anisotropy;
    t.needsUpdate = true;
    return t;
  };
  return { hf: make(l.hf, true), aux: make(l.aux, false) };
}

function bakeInWorker(near: number, far: number): Promise<BakedField> {
  return new Promise((resolve, reject) => {
    let w: Worker;
    try {
      w = new Worker(new URL('./heightfield.worker.ts', import.meta.url), { type: 'module' });
    } catch (e) {
      reject(e);
      return;
    }
    w.onmessage = (e: MessageEvent<BakedField>) => {
      resolve(e.data);
      w.terminate();
    };
    w.onerror = (e) => {
      e.preventDefault?.();
      reject(new Error(e.message || 'heightfield worker failed'));
      w.terminate();
    };
    w.postMessage({ near, far });
  });
}

/** Bake the heightfield (in a Worker; on the main thread if a Worker cannot run) and make its textures. */
export async function loadHeightfield(near: number, far: number, anisotropy = 4): Promise<Heightfield> {
  let worker = true;
  let field: BakedField;
  try {
    field = await bakeInWorker(near, far);
  } catch (err) {
    console.warn('[world] heightfield worker unavailable, baking on the main thread.', err);
    worker = false;
    field = bakeHeightfield(near, far);
  }
  const n = levelTextures(field.near, anisotropy);
  const f = levelTextures(field.far, anisotropy);
  return {
    near: n,
    far: f,
    ms: field.ms,
    worker,
    dispose() {
      for (const t of [n.hf, n.aux, f.hf, f.aux]) t.dispose();
    },
  };
}

/** Uniforms the terrain reads (part of the engine's shared set). Until the bake is in, they hold a flat 1×1 stand-in. */
export function heightfieldUniforms(): Record<string, IUniform> {
  const flat = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1, RGBAFormat, UnsignedByteType);
  flat.needsUpdate = true;
  return {
    tHfNear: { value: flat },
    tHfFar: { value: flat },
    tAuxNear: { value: flat },
    tAuxFar: { value: flat },
  };
}

export function useHeightfield(hf: Heightfield, shared: Record<string, IUniform>) {
  shared.tHfNear.value = hf.near.hf;
  shared.tHfFar.value = hf.far.hf;
  shared.tAuxNear.value = hf.near.aux;
  shared.tAuxFar.value = hf.far.aux;
}

const rect = (r: typeof HF_NEAR) => `vec3(${r.x0.toFixed(1)}, ${r.z0.toFixed(1)}, ${(1 / r.size).toFixed(8)})`;

/**
 * Reading the heightfield (vertex and fragment shaders).
 *   hf  = (height m, dh/dx, dh/dz, sand tone 0..1)
 *   aux = (moon visibility, crest, hollow, 1)
 * The near level is used inside its square, the far one outside, blended over about 19 m.
 */
export const HEIGHTFIELD_GLSL = /* glsl */ `
uniform sampler2D tHfNear;
uniform sampler2D tHfFar;
uniform sampler2D tAuxNear;
uniform sampler2D tAuxFar;
const vec3 HF_NEAR_R = ${rect(HF_NEAR)};
const vec3 HF_FAR_R = ${rect(HF_FAR)};
vec2 hfUvNear(vec2 xz){ return (xz - HF_NEAR_R.xy)*HF_NEAR_R.z; }
vec2 hfUvFar(vec2 xz){ return (xz - HF_FAR_R.xy)*HF_FAR_R.z; }
float hfNearW(vec2 xz){
  vec2 u = hfUvNear(xz);
  vec2 e = min(u, 1.0 - u);
  return smoothstep(0.004, 0.06, min(e.x, e.y));
}
float hfHeight(vec2 xz){
  float w = hfNearW(xz);
  return mix(textureLod(tHfFar, hfUvFar(xz), 0.0).r, textureLod(tHfNear, hfUvNear(xz), 0.0).r, w);
}
`;

/** Fragment shaders only (filtered look-ups need screen derivatives). */
export const HEIGHTFIELD_FRAG_GLSL = /* glsl */ `
void hfSample(vec2 xz, out vec4 hf, out vec4 aux){
  float w = hfNearW(xz);
  vec2 un = hfUvNear(xz), uf = hfUvFar(xz);
  vec2 nx = dFdx(un), ny = dFdy(un);
  vec2 fx = nx*(HF_FAR_R.z/HF_NEAR_R.z), fy = ny*(HF_FAR_R.z/HF_NEAR_R.z);
  hf = vec4(0.0);
  aux = vec4(0.0);
  if (w > 0.0) {
    hf += w*textureGrad(tHfNear, un, nx, ny);
    aux += w*textureGrad(tAuxNear, un, nx, ny);
  }
  if (w < 1.0) {
    hf += (1.0 - w)*textureGrad(tHfFar, uf, fx, fy);
    aux += (1.0 - w)*textureGrad(tAuxFar, uf, fx, fy);
  }
}
`;
