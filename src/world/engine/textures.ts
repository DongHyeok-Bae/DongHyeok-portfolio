// Textures the sand is shaded with, all made here at start-up (nothing is downloaded).
//
//   ripple  — wind ripples as a normal map, rendered once on the GPU during the start-up bake,
//             with mipmaps and anisotropic filtering, so ripples fade into an even tone with
//             distance instead of aliasing into white streaks. RG: shallow ripples (flat sand:
//             long, sinuous crests across the wind that fork and fade in patches). BA: steep
//             ripples (dune slopes: larger, more regular, along the contour). Stored as the slope
//             of the ripple surface (dh/du, dh/dv), 0.5 = flat; u runs across the crests.
//   glitter — one random facet per texel (about 40% of texels; the rest hold no facet), for the
//             glints of single grains. RGB: the facet's direction, A: a random grain tone.
//             Mipmapped: a mip that averages many facets has a short vector and stays dark, so
//             distant sand does not shimmer.
//   noise   — smooth tileable value noise, four independent channels (128², mipmapped): lumps and
//             tone of the tamped stair sand, for a texture look-up instead of several noise calls.
import {
  BufferAttribute,
  BufferGeometry,
  Camera,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  RGBAFormat,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  UnsignedByteType,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import { FS_VERT, NOISE_GLSL } from './glsl';
import type { TierSpec } from '../config';

const GLITTER_SIZE = 256;

function glitterTexture() {
  const n = GLITTER_SIZE;
  const data = new Uint8Array(n * n * 4);
  let a = 0x9e3779b9;
  const rnd = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < n * n; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    if (rnd() < 0.42) {
      // a direction uniformly on the sphere
      const u = rnd() * 2 - 1;
      const ph = rnd() * Math.PI * 2;
      const r = Math.sqrt(1 - u * u);
      x = r * Math.cos(ph);
      y = u;
      z = r * Math.sin(ph);
    }
    data[i * 4] = Math.round((x * 0.5 + 0.5) * 255);
    data[i * 4 + 1] = Math.round((y * 0.5 + 0.5) * 255);
    data[i * 4 + 2] = Math.round((z * 0.5 + 0.5) * 255);
    data[i * 4 + 3] = Math.round(rnd() * 255);
  }
  const tex = new DataTexture(data, n, n, RGBAFormat, UnsignedByteType);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

const NOISE_SIZE = 128;

/** Smooth tileable value noise (2 octaves), four independent channels. */
function noiseTexture() {
  const n = NOISE_SIZE;
  const data = new Uint8Array(n * n * 4);
  const lattice = (P: number, seed: number) => {
    const v = new Float32Array(P * P);
    let a = seed;
    for (let i = 0; i < v.length; i++) {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      v[i] = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return (x: number, y: number) => {
      const fx = (x / n) * P;
      const fy = (y / n) * P;
      const ix = Math.floor(fx);
      const iy = Math.floor(fy);
      let tx = fx - ix;
      let ty = fy - iy;
      tx = tx * tx * (3 - 2 * tx);
      ty = ty * ty * (3 - 2 * ty);
      const g = (i: number, j: number) => v[(((j % P) + P) % P) * P + (((i % P) + P) % P)];
      const top = g(ix, iy) + (g(ix + 1, iy) - g(ix, iy)) * tx;
      const bot = g(ix, iy + 1) + (g(ix + 1, iy + 1) - g(ix, iy + 1)) * tx;
      return top + (bot - top) * ty;
    };
  };
  for (let c = 0; c < 4; c++) {
    const lo = lattice(16, 0x1234 + c * 977);
    const hi = lattice(32, 0x8765 + c * 613);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) data[(y * n + x) * 4 + c] = Math.round((0.68 * lo(x, y) + 0.32 * hi(x, y)) * 255);
  }
  const tex = new DataTexture(data, n, n, RGBAFormat, UnsignedByteType);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

const RIPPLE_GLSL = /* glsl */ `
${NOISE_GLSL}
uniform float uTexel;
varying vec2 vUv;
// value noise with a period of P cells: it tiles over 0..1
float hp(vec2 c, float P, float s){ return hash21(mod(c, P) + s*17.31); }
float pn(vec2 uv, float P, float s){
  vec2 x = uv*P, i = floor(x), f = fract(x);
  f = f*f*(3.0 - 2.0*f);
  return mix(mix(hp(i, P, s), hp(i + vec2(1.0, 0.0), P, s), f.x), mix(hp(i + vec2(0.0, 1.0), P, s), hp(i + vec2(1.0, 1.0), P, s), f.x), f.y);
}
float pfbm(vec2 uv, float P, float s){ return 0.55*pn(uv, P, s) + 0.3*pn(uv, P*2.0, s + 1.0) + 0.15*pn(uv, P*4.0, s + 2.0); }
// one ripple across: a long gentle windward rise, a short steeper lee
float prof(float t, float c){ return t < c ? smoothstep(0.0, c, t) : 1.0 - smoothstep(c, 1.0, t); }
// Crests run along v. A second set with one crest more is blended in by a slow mask: where the
// two meet, crests fork and end, as real ripples do. Ripples fade in and out in patches.
float ripple(vec2 uv, float count, float warp, float c, float s){
  float w1 = pfbm(uv, 3.0, s)*2.0 - 1.0;
  float w2 = pfbm(uv + 0.37, 6.0, s + 5.0)*2.0 - 1.0;
  float ph = uv.x*count + warp*(w1 + 0.3*w2);
  float ph2 = uv.x*(count + 1.0) + warp*(0.9*w1 + 0.35*w2) + 0.5;
  float m = smoothstep(0.3, 0.7, pfbm(uv + 0.71, 2.0, s + 9.0));
  float h = mix(prof(fract(ph), c), prof(fract(ph2), c), m);
  return h*(0.45 + 0.55*smoothstep(0.15, 0.75, pfbm(uv + 0.13, 4.0, s + 13.0)));
}
vec2 slope(vec2 uv, float count, float warp, float c, float s){
  vec2 e = vec2(uTexel, 0.0);
  float dx = ripple(uv + e.xy, count, warp, c, s) - ripple(uv - e.xy, count, warp, c, s);
  float dy = ripple(uv + e.yx, count, warp, c, s) - ripple(uv - e.yx, count, warp, c, s);
  // per unit of the tile → about ±1 at the steepest
  return clamp(vec2(dx, dy)/(2.0*uTexel)/(count*4.0), -1.0, 1.0);
}
void main(){
  vec2 shallow = slope(vUv, 24.0, 0.9, 0.7, 1.0);
  vec2 steep = slope(vUv, 14.0, 0.6, 0.62, 7.0);
  gl_FragColor = vec4(shallow*0.5 + 0.5, steep*0.5 + 0.5);
}
`;

export function createSandTextures(renderer: WebGLRenderer, spec: TierSpec) {
  const size = spec.ripple;
  const aniso = Math.min(renderer.capabilities.getMaxAnisotropy(), spec.ripple >= 1024 ? 16 : 8);
  const ripple = new WebGLRenderTarget(size, size, {
    type: UnsignedByteType,
    minFilter: LinearMipmapLinearFilter,
    magFilter: LinearFilter,
    wrapS: RepeatWrapping,
    wrapT: RepeatWrapping,
    generateMipmaps: true,
    anisotropy: aniso,
    depthBuffer: false,
  });
  const glitter = glitterTexture();
  const noise = noiseTexture();

  const tri = new BufferGeometry();
  tri.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mat = new ShaderMaterial({
    uniforms: { uTexel: { value: 1 / size } },
    vertexShader: FS_VERT,
    fragmentShader: RIPPLE_GLSL,
    depthTest: false,
    depthWrite: false,
  });
  const scene = new Scene();
  const quad = new Mesh(tri, mat);
  quad.frustumCulled = false;
  scene.add(quad);
  const cam = new Camera();
  // rendered in strips, so no single frame carries a long GPU job
  const STRIPS = size >= 1024 ? 4 : size >= 512 ? 2 : 1;
  let step = 0;

  return {
    ripple: ripple.texture,
    glitter,
    noise,
    /** Compile the bake shader in the background. */
    compile(r: WebGLRenderer) {
      const prev = r.getRenderTarget();
      r.setRenderTarget(ripple);
      const job = r.compileAsync(scene, cam);
      r.setRenderTarget(prev);
      return job;
    },
    /** Render one more strip of the ripple map. Returns true when it is done. */
    bakeStep(r: WebGLRenderer) {
      if (step >= STRIPS) return true;
      const prev = r.getRenderTarget();
      const h = Math.ceil(size / STRIPS);
      ripple.scissor.set(0, step * h, size, Math.min(h, size - step * h));
      ripple.scissorTest = STRIPS > 1;
      r.setRenderTarget(ripple);
      r.render(scene, cam);
      r.setRenderTarget(prev);
      step++;
      if (step >= STRIPS) ripple.scissorTest = false;
      return step >= STRIPS;
    },
    get baked() {
      return step >= STRIPS;
    },
    dispose() {
      ripple.dispose();
      glitter.dispose();
      noise.dispose();
      mat.dispose();
      tri.dispose();
    },
  };
}

export type SandTextures = ReturnType<typeof createSandTextures>;
