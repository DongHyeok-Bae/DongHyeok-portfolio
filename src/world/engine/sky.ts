// Night sky.
//   baked  — the Milky Way (domain-warped clouds, a warm core, dark dust lanes), faint gold
//            dream-dust and thousands of faint stars are rendered once into a cube map, one
//            strip per frame (bakeStep), and the dome only looks them up.
//   dome   — the gradient is analytic (smooth, no banding): indigo-violet zenith → royal blue →
//            a thin luminous teal band on the horizon, brighter on the moon's side, plus the
//            moon's glow and a tight warm glow around the guide star.
//   live   — a few hundred bright stars in blackbody colours that twinkle, a large soft full
//            moon low in the west-south-west (it motivates the moonlight on the sand), the
//            gold-white guide star, and now and then a gold shooting star.
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Camera,
  CustomBlending,
  Group,
  LinearFilter,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  UnsignedByteType,
  Vector3,
  WebGLCubeRenderTarget,
  type IUniform,
  type WebGLRenderer,
} from 'three';
import { COMMON_GLSL, FS_VERT, OUT_GLSL } from './glsl';
import { MOON_DIR, STAR_DIR } from './layout';
import type { TierSpec } from '../config';

const R = 600;

// The band of the Milky Way: a great circle that rises from the north-east
// horizon, passes just beside the guide star and arches overhead to the west.
const dir = (azDeg: number, elDeg: number) => {
  const az = (azDeg * Math.PI) / 180;
  const el = (elDeg * Math.PI) / 180;
  return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
};
const cross = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: number[]) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const BAND_A = dir(15, 4);
const BAND_N = norm(cross(BAND_A, dir(-40, 66)));
const BAND_B = norm(cross(BAND_N, BAND_A));
/** The bright, warm core of the galaxy: low, below and to the right of the guide star. */
const CORE_A = 0.18;
const MW_CORE = norm([0, 1, 2].map((i) => BAND_A[i] * Math.cos(CORE_A) + BAND_B[i] * Math.sin(CORE_A)));
const glv = (a: number[]) => `vec3(${a.map((n) => n.toFixed(5)).join(', ')})`;

/** Baked values are stored as pow(emission·ENC, 1/2.2) in 8 bits (plus dither): about one display step of precision. */
const ENC = 6;

const SKY_GLSL = /* glsl */ `
const vec3 BAND_N = ${glv(BAND_N)};
const vec3 BAND_A = ${glv(BAND_A)};
const vec3 BAND_B = ${glv(BAND_B)};
const vec3 MW_CORE = ${glv(MW_CORE)};
#define SKY_ENC ${ENC.toFixed(1)}
// the moon's glow in the sky: cool teal-blue
const vec3 SKY_MOONGLOW = vec3(0.05, 0.19, 0.42);
`;

const SIMPLEX_GLSL = /* glsl */ `
// 3D simplex noise (Ian McEwan, Ashima Arts, MIT licence)
vec3 mod289(vec3 x){ return x - floor(x*(1.0/289.0))*289.0; }
vec4 mod289(vec4 x){ return x - floor(x*(1.0/289.0))*289.0; }
vec4 permute(vec4 x){ return mod289(((x*34.0) + 1.0)*x); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314*r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_*D.wyz - D.xzx;
  vec4 j = p - 49.0*floor(p*ns.z*ns.z);
  vec4 x_ = floor(j*ns.z);
  vec4 y_ = floor(j - 7.0*x_);
  vec4 x = x_*ns.x + ns.yyyy;
  vec4 y = y_*ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 nm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= nm.x; p1 *= nm.y; p2 *= nm.z; p3 *= nm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m*m;
  return 42.0*dot(m*m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
float fbm3(vec3 p, int oct){
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 8; i++) {
    if (i >= oct) break;
    s += a*snoise(p);
    p = p*2.03 + vec3(17.1, -9.3, 4.7);
    a *= 0.5;
  }
  return s;
}
`;

// ── CPU helpers for the live stars ─────────────────────────────────────────
function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Approximate colour of a black body at `kelvin` (Tanner Helland's fit), linear RGB, luminance 1. */
function blackbody(kelvin: number): [number, number, number] {
  const t = kelvin / 100;
  const r = t <= 66 ? 255 : 329.698727446 * Math.pow(t - 60, -0.1332047592);
  const g = t <= 66 ? 99.4708025861 * Math.log(t) - 161.1195681661 : 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  const lin = (v: number) => {
    const s = Math.min(255, Math.max(0, v)) / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const c: [number, number, number] = [lin(r), lin(g), lin(b)];
  const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return [c[0] / l, c[1] / l, c[2] / l];
}

export function createSky(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const group = new Group();

  // ── the baked layer ────────────────────────────────────────────────────
  const size = spec.skyCube;
  const cube = new WebGLCubeRenderTarget(size, {
    type: UnsignedByteType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    generateMipmaps: false,
    depthBuffer: false,
  });
  const tri = new BufferGeometry();
  tri.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const bakeMat = new ShaderMaterial({
    uniforms: { uFace: { value: 0 }, uTexelAng: { value: Math.PI / 2 / size } },
    vertexShader: FS_VERT,
    depthTest: false,
    depthWrite: false,
    fragmentShader: /* glsl */ `
      ${COMMON_GLSL}
      ${SKY_GLSL}
      ${SIMPLEX_GLSL}
      uniform float uFace;
      uniform float uTexelAng;
      varying vec2 vUv;
      // texel (s, t) of a cube face → direction, as the GL cube map lookup defines it
      vec3 faceDir(float f, vec2 uv){
        vec2 s = uv*2.0 - 1.0;
        if (f < 0.5) return vec3(1.0, -s.y, -s.x);
        if (f < 1.5) return vec3(-1.0, -s.y, s.x);
        if (f < 2.5) return vec3(s.x, 1.0, s.y);
        if (f < 3.5) return vec3(s.x, -1.0, -s.y);
        if (f < 4.5) return vec3(s.x, -s.y, 1.0);
        return vec3(-s.x, -s.y, -1.0);
      }
      // Faint stars: one may sit in each cell of a grid laid through the sky; each is a small
      // round spot about a texel and a half across. Spots narrower than half a cell only need
      // the 2×2×2 cells around the nearest corner; wider ones look at all 27 neighbours.
      vec3 faintStars(vec3 d, float scale, float density, float gain){
        vec3 p = d*scale;
        float sig = uTexelAng*0.7*scale;
        bool wide = sig > 0.3;
        vec3 c = wide ? floor(p) - 1.0 : floor(p - 0.5);
        int n = wide ? 3 : 2;
        vec3 acc = vec3(0.0);
        for (int z = 0; z < 3; z++)
        for (int y = 0; y < 3; y++)
        for (int x = 0; x < 3; x++) {
          if (x >= n || y >= n || z >= n) continue;
          vec3 cell = c + vec3(float(x), float(y), float(z));
          if (hash31(cell) > density) continue;
          vec3 sp = normalize(cell + hash33(cell + 7.13))*scale;
          float dd = dot(p - sp, p - sp);
          float h = hash31(cell + 3.31);
          float bright = (0.12 + 2.4*pow(h, 7.0))*gain;
          float warm = hash31(cell + 11.7);
          vec3 tint = warm < 0.18 ? vec3(1.0, 0.78, 0.55) : warm < 0.4 ? vec3(1.0, 0.93, 0.82) : warm > 0.86 ? vec3(0.72, 0.82, 1.0) : vec3(0.9, 0.94, 1.0);
          acc += tint*bright*exp(-dd/(sig*sig));
        }
        return acc;
      }
      void main(){
        vec3 d = normalize(faceDir(uFace, vUv));
        vec3 emit = vec3(0.0);

        // ── Milky Way ──
        // Noise is laid out in band coordinates and stretched along the band, so clouds and dust
        // run with it (the seam of 'along' is below the southern horizon).
        float bd = dot(d, BAND_N);
        float along = atan(dot(d, BAND_B), dot(d, BAND_A));
        vec3 bc = vec3(cos(along)*3.4, sin(along)*3.4, bd*7.5);
        float bulge = exp(-(1.0 - dot(d, MW_CORE))*14.0);
        float width = 0.12 + 0.11*bulge;
        float band = exp(-bd*bd/(width*width));
        // (a gentle warp: a strong one turned the band into swirling smoke)
        vec3 w = vec3(fbm3(bc*0.8 + 3.1, 3), fbm3(bc*0.8 + 9.7, 3), fbm3(bc*0.8 - 5.3, 3))*0.38;
        float cloud = clamp(fbm3(bc*1.4 + w, 6)*0.75 + 0.5, 0.0, 1.0);
        float knots = pow(clamp(fbm3(bc*3.6 + w*1.5 + 31.0, 5)*0.8 + 0.5, 0.0, 1.0), 3.0);
        float glow = band*(0.1 + 0.95*pow(cloud, 2.6) + 0.9*knots*band)*(0.55 + 2.4*bulge);
        // dark dust: mottled patches drawn out along the plane, and one long rift through the core
        float dn = fbm3(bc*vec3(2.4, 2.4, 2.0) + w*1.2 + 20.0, 6);
        float lanes = smoothstep(0.04, 0.42, dn)*exp(-bd*bd/(width*width*0.35));
        float rc = bd + 0.012 - 0.03*fbm3(bc*0.9 + 40.0, 3);
        float rift = exp(-rc*rc/pow(0.016 + 0.026*bulge, 2.0))*smoothstep(0.05, 0.7, band)*smoothstep(-0.25, 0.3, fbm3(bc*1.1 + 50.0, 3) + 0.15);
        float dark = clamp(lanes*0.5 + rift*0.7, 0.0, 0.85);
        vec3 mwCol = mix(MW_COOL, MW_WARM, clamp(bulge*2.2 + knots*0.3, 0.0, 1.0));
        emit += mwCol*glow*(1.0 - dark)*0.038;
        // the band is made of stars: a dense field of very faint ones where it glows
        float field = glow*(1.0 - dark);
        if (field > 0.004) emit += faintStars(d, 640.0, 0.05, 0.05)*(field*(1.2 + 1.3*smoothstep(0.0022, 0.0016, uTexelAng)));
        // unresolved star clouds: fine grain inside the band
        float grain = pow(hash31(floor(d*900.0)), 18.0);
        emit += vec3(0.85, 0.9, 1.0)*grain*band*(1.0 - dark)*0.09;

        // ── gold dream-dust: thin streamers drifting across the sky ──
        vec3 dq = d*vec3(1.6, 3.4, 1.6) + w*0.5;
        float strand = 1.0 - abs(fbm3(dq + 60.0, 5));
        strand = pow(clamp(strand, 0.0, 1.0), 9.0);
        float patchy = smoothstep(0.05, 0.45, fbm3(d*1.3 + 80.0, 3) + 0.25);
        emit += mix(DREAM_AMBER, DREAM_GLOW, strand)*strand*patchy*0.012*smoothstep(-0.02, 0.35, d.y);

        // ── faint stars ── (a coarse cube cannot draw the finest: fewer and softer there)
        float fine = smoothstep(0.0022, 0.0016, uTexelAng);
        emit += faintStars(d, 210.0, 0.010, 0.10*(0.6 + 0.4*fine));
        if (fine > 0.0) emit += faintStars(d, 470.0, 0.0035, 0.05*fine);

        emit *= smoothstep(-0.08, 0.03, d.y);
        float ext = 1.0 - dark*0.12*band;

        vec3 enc = pow(clamp(emit*SKY_ENC, 0.0, 1.0), vec3(1.0/2.2));
        enc += (hash21(gl_FragCoord.xy + uFace*37.0) - 0.5)/255.0;
        gl_FragColor = vec4(enc, ext);
      }`,
  });
  const bakeScene = new Scene();
  const bakeQuad = new Mesh(tri, bakeMat);
  bakeQuad.frustumCulled = false;
  bakeScene.add(bakeQuad);
  const bakeCam = new Camera();
  // a face is baked in strips, so no single frame carries a long GPU job
  const STRIPS = size >= 768 ? 4 : size >= 512 ? 2 : 1;
  const STEPS = 6 * STRIPS;
  let step = 0;

  // ── dome ───────────────────────────────────────────────────────────────
  const dome = new Mesh(
    new SphereGeometry(R, 48, 24),
    new ShaderMaterial({
      uniforms: { ...shared, tSky: { value: cube.texture } },
      defines,
      side: BackSide,
      depthTest: false,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main(){
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        ${SKY_GLSL}
        uniform samplerCube tSky;
        varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          float up = max(d.y, 0.0);
          // indigo-violet at the top, royal blue in the middle, lighter blue low down
          vec3 col = mix(SKY_LOW, SKY_MID, smoothstep(0.02, 0.32, up));
          col = mix(col, SKY_HIGH, smoothstep(0.26, 0.62, up));
          col = mix(col, SKY_ZENITH, smoothstep(0.55, 1.0, up));
          // a thin luminous teal band on the horizon, brighter on the moon's side
          vec2 hz = normalize(d.xz + vec2(1e-5));
          float moonSide = 0.5 + 0.5*dot(hz, normalize(MOON_DIR.xz));
          col += SKY_BAND*exp(-up*up*140.0)*(0.45 + 0.75*moonSide);
          col += SKY_MOONSIDE*exp(-up*up*10.0)*moonSide*moonSide*moonSide;
          // the moon lights the air around it
          float m = max(dot(d, MOON_DIR), 0.0);
          col += SKY_MOONGLOW*(pow(m, 10.0)*0.22 + pow(m, 70.0)*0.5);

          // Milky Way, dust and faint stars (baked)
          vec4 s = textureCube(tSky, d);
          vec3 emit = pow(s.rgb, vec3(2.2))/SKY_ENC;
          col *= s.a;
          col += emit*(1.0 + 1.3*uGrow)*(1.0 - 0.7*pow(m, 24.0));

          // a tight warm glow around the guide star (the sprite draws the star itself)
          float g = max(dot(d, STAR_DIR), 0.0);
          col += STAR_HALO*(pow(g, 2400.0)*0.10 + pow(g, 260.0)*0.014)*(1.0 + 1.8*uGrow);

          // the gold flow lights the low haze
          float along = atan(d.x, -d.z);
          col += FLOW_COL*0.012*pow(clamp(1.0 - up, 0.0, 1.0), 22.0)*(0.6 + 0.4*sin(uFlow*0.4 + along*3.0));
          if (d.y < 0.0) col = mix(col, HORIZON*0.7, smoothstep(0.0, -0.12, d.y));
          gl_FragColor = worldOut(col, 1.0);
        }`,
    }),
  );
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  group.add(dome);

  // ── bright stars ───────────────────────────────────────────────────────
  const n = spec.stars;
  const rnd = mulberry(20261216);
  const pos = new Float32Array(n * 3);
  const data = new Float32Array(n * 4); // brightness, size class, twinkle rate, phase
  const tint = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let v: number[];
    if (rnd() < 0.3) {
      // gathered along the Milky Way
      const a = rnd() * Math.PI * 2;
      const off = (rnd() + rnd() + rnd() - 1.5) * 0.2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      v = norm([0, 1, 2].map((k) => BAND_A[k] * c + BAND_B[k] * s + BAND_N[k] * off));
    } else {
      const y = rnd() * 1.03 - 0.03;
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      v = [Math.cos(a) * r, y, Math.sin(a) * r];
    }
    if (v[1] < -0.03) v[1] = -v[1];
    pos.set([v[0] * R * 0.98, v[1] * R * 0.98, v[2] * R * 0.98], i * 3);
    // many faint, a few bright: the brightest dozen get spikes
    const b = 0.22 + 0.9 * Math.pow(rnd(), 3) + 4.2 * Math.pow(rnd(), 22);
    data[i * 4] = b;
    data[i * 4 + 1] = b > 3.6 ? 1 : 0;
    data[i * 4 + 2] = 0.6 + rnd() * 2.6;
    data[i * 4 + 3] = rnd() * 6.283;
    // spectral class by temperature: mostly yellow-white and white, some blue-white, some orange
    const u = rnd();
    const kelvin = u < 0.18 ? 3100 + rnd() * 1300 : u < 0.6 ? 4600 + rnd() * 1600 : u < 0.86 ? 6200 + rnd() * 2400 : 9000 + rnd() * 9000;
    tint.set(blackbody(kelvin), i * 3);
  }
  const sg = new BufferGeometry();
  sg.setAttribute('position', new BufferAttribute(pos, 3));
  sg.setAttribute('aData', new BufferAttribute(data, 4));
  sg.setAttribute('aTint', new BufferAttribute(tint, 3));
  const stars = new Points(
    sg,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        uniform float uPx;
        attribute vec4 aData;
        attribute vec3 aTint;
        varying vec3 vCol;
        varying float vSize;
        varying float vSpike;
        void main(){
          vec3 d = normalize(position);
          // scintillation: stronger low in the sky, where the light crosses more air
          float low = 1.0 - smoothstep(0.05, 0.6, d.y);
          float tw = sin(uTime*aData.z*2.3 + aData.w)*sin(uTime*aData.z*0.9 + aData.w*1.7);
          float bright = aData.x*(1.0 + tw*(0.14 + 0.34*low))*(1.0 + 0.5*uGrow);
          bright *= smoothstep(-0.01, 0.14, d.y);                          // the horizon dims them
          bright *= 1.0 - 0.85*pow(max(dot(d, STAR_DIR), 0.0), 300.0);     // room around the guide star
          bright *= 1.0 - 0.8*pow(max(dot(d, MOON_DIR), 0.0), 40.0);       // the moon outshines them
          vCol = aTint*bright;
          vSpike = aData.y;
          float size = (aData.y > 0.5 ? 34.0 : 3.0 + 2.6*sqrt(aData.x))*uPx;
          vSize = size;
          gl_PointSize = size;
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          p.z = p.w*0.99999;
          gl_Position = p;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec3 vCol;
        varying float vSize;
        varying float vSpike;
        void main(){
          vec2 q = (gl_PointCoord - 0.5)*vSize;      // pixels from the centre
          float r2 = dot(q, q);
          float core = exp(-r2/0.55);                  // a crisp point, about a pixel and a half
          float glow = exp(-sqrt(r2)/1.3)*0.10;
          float a = core + glow;
          if (vSpike > 0.5) {
            vec2 b = abs(q);
            a += (exp(-b.y*1.6)*exp(-b.x*0.22) + exp(-b.x*1.6)*exp(-b.y*0.22))*0.22;
          }
          gl_FragColor = worldOut(vCol*a, 1.0);
        }`,
    }),
  );
  stars.renderOrder = -9;
  stars.frustumCulled = false;
  group.add(stars);

  // ── the moon ───────────────────────────────────────────────────────────
  // A large soft full moon (about 7° across: larger than life, as night skies are drawn).
  const MOON_R = 0.06; // angular radius, radians
  const moonQuad = R * 0.96 * Math.tan(MOON_R) * 3.2;
  const moon = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main(){
          vUv = (uv*2.0 - 1.0)*3.2;   // in moon radii
          vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          mv.xy += position.xy*${(moonQuad * 2).toFixed(2)};
          vec4 p = projectionMatrix * mv;
          p.z = p.w*0.999985;
          gl_Position = p;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        ${SKY_GLSL}
        varying vec2 vUv;
        void main(){
          float r = length(vUv);
          float aa = fwidth(r)*1.2;
          float disc = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r);
          float mu = sqrt(max(1.0 - r*r, 0.0));
          float limb = 0.62 + 0.38*pow(mu, 0.55);
          // soft grey seas, no features to read
          vec2 p = vUv*1.15;
          float seas = smoothstep(0.42, 0.74, fbm2(p*1.7 + vec2(3.7, 1.9)));
          float tex = 1.0 - 0.2*seas - 0.05*(vnoise(p*9.0) - 0.5);
          vec3 c = MOON_DISC*limb*tex*disc;
          // the air right around it
          float out_ = max(r - 1.0, 0.0);
          c += SKY_MOONGLOW*(exp(-out_*6.0)*0.55 + exp(-out_*1.6)*0.12)*(1.0 - disc);
          gl_FragColor = worldOut(c, disc);
        }`,
    }),
  );
  moon.position.set(MOON_DIR[0] * R * 0.96, MOON_DIR[1] * R * 0.96, MOON_DIR[2] * R * 0.96);
  moon.renderOrder = -8.5;
  moon.frustumCulled = false;
  group.add(moon);

  // ── the guide star ─────────────────────────────────────────────────────
  const guide = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uGrow;
        varying vec2 vUv;
        void main(){
          vUv = uv*2.0 - 1.0;
          vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          mv.xy += position.xy*${(R * 0.16).toFixed(1)}*(1.0 + uGrow*1.2);
          vec4 p = projectionMatrix * mv;
          p.z = p.w*0.99998;
          gl_Position = p;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec2 vUv;
        void main(){
          float r = length(vUv);
          float breath = 0.94 + 0.06*sin(uTime*0.9);
          float core = exp(-r*r*3200.0)*14.0;
          float halo = exp(-r*30.0)*0.55 + exp(-r*11.0)*0.05*(1.0 + uGrow);
          // four thin spikes, and four fainter ones between them
          vec2 a = abs(vUv);
          float spikes = (exp(-a.y*210.0)*exp(-a.x*6.0) + exp(-a.x*210.0)*exp(-a.y*7.5))*0.55;
          vec2 b = abs(mat2(0.7071, -0.7071, 0.7071, 0.7071)*vUv);
          spikes += (exp(-b.y*300.0)*exp(-b.x*15.0) + exp(-b.x*300.0)*exp(-b.y*15.0))*0.14;
          float edge = smoothstep(1.0, 0.6, r);
          vec3 col = (STAR_HALO*(halo + spikes*0.8) + STAR_CORE*core)*breath*edge*(1.0 + 0.7*uGrow);
          gl_FragColor = worldOut(col, 1.0);
        }`,
    }),
  );
  guide.position.set(STAR_DIR[0] * R * 0.97, STAR_DIR[1] * R * 0.97, STAR_DIR[2] * R * 0.97);
  guide.renderOrder = -8;
  guide.frustumCulled = false;
  group.add(guide);

  // ── shooting stars ─────────────────────────────────────────────────────
  const SEG = 28;
  const lp = new Float32Array((SEG + 1) * 2 * 3);
  const la = new Float32Array((SEG + 1) * 2 * 2);
  const li: number[] = [];
  for (let i = 0; i <= SEG; i++) {
    for (let s = 0; s < 2; s++) {
      la[(i * 2 + s) * 2] = i / SEG;
      la[(i * 2 + s) * 2 + 1] = s * 2 - 1;
    }
    if (i < SEG) li.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  }
  const streakGeo = new BufferGeometry();
  streakGeo.setAttribute('position', new BufferAttribute(lp, 3));
  streakGeo.setAttribute('aTS', new BufferAttribute(la, 2));
  streakGeo.setIndex(li);
  interface Streak {
    mesh: Mesh;
    u: { uA: { value: Vector3 }; uB: { value: Vector3 }; uHead: { value: number }; uAmp: { value: number } };
    t: number;
    dur: number;
    live: boolean;
  }
  const streaks: Streak[] = [];
  for (let k = 0; k < spec.shooting; k++) {
    const u = { uA: { value: new Vector3() }, uB: { value: new Vector3() }, uHead: { value: 0 }, uAmp: { value: 0 } };
    const mesh = new Mesh(
      streakGeo,
      new ShaderMaterial({
        uniforms: { ...shared, ...u },
        defines,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: /* glsl */ `
          uniform vec3 uA;
          uniform vec3 uB;
          uniform float uHead;
          attribute vec2 aTS;
          varying vec2 vTS;
          vec3 along(float t){
            float ang = acos(clamp(dot(uA, uB), -1.0, 1.0));
            return normalize(sin((1.0 - t)*ang)*uA + sin(t*ang)*uB + 1e-6);
          }
          void main(){
            float t = uHead - (1.0 - aTS.x)*0.55;      // the trail is a bit over half the path long
            float tc = clamp(t, 0.0, 1.0);
            vec3 d = along(tc);
            vec3 tg = normalize(along(min(tc + 0.02, 1.0)) - along(max(tc - 0.02, 0.0)) + 1e-6);
            vec3 side = normalize(cross(d, tg));
            vec3 wp = d*${(R * 0.95).toFixed(1)} + side*aTS.y*(0.35 + 0.85*aTS.x);
            vTS = vec2(aTS.x*step(0.0, t)*step(t, 1.0), aTS.y);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(wp, 1.0);
            p.z = p.w*0.99997;
            gl_Position = p;
          }`,
        fragmentShader: /* glsl */ `
          ${COMMON_GLSL}
          ${OUT_GLSL}
          uniform float uAmp;
          varying vec2 vTS;
          void main(){
            float a = exp(-vTS.y*vTS.y*3.0)*pow(vTS.x, 2.2)*uAmp;
            vec3 col = mix(DREAM_GOLD*1.6, DREAM_CORE*7.0, pow(vTS.x, 10.0));
            gl_FragColor = worldOut(col*a, 1.0);
          }`,
      }),
    );
    mesh.renderOrder = -7.5;
    mesh.frustumCulled = false;
    mesh.visible = false;
    group.add(mesh);
    streaks.push({ mesh, u, t: 0, dur: 1, live: false });
  }
  let nextStreak = 4 + Math.random() * 6;
  const fwd = new Vector3();
  const tmp = new Vector3();
  const up = new Vector3(0, 1, 0);

  function launch(camDir: Vector3) {
    const s = streaks.find((x) => !x.live);
    if (!s) return;
    // somewhere in the upper part of the view, gliding down and sideways
    const yaw = Math.atan2(camDir.x, -camDir.z) + (Math.random() - 0.5) * 1.2;
    const el = 0.3 + Math.random() * 0.55;
    s.u.uA.value.set(Math.sin(yaw) * Math.cos(el), Math.sin(el), -Math.cos(yaw) * Math.cos(el));
    const heading = (Math.random() < 0.5 ? -1 : 1) * (0.5 + Math.random() * 0.7); // radians from straight down
    fwd.copy(up).negate().projectOnPlane(s.u.uA.value).normalize();
    tmp.crossVectors(s.u.uA.value, fwd).normalize();
    const len = 0.16 + Math.random() * 0.14;
    fwd.multiplyScalar(Math.cos(heading)).addScaledVector(tmp, Math.sin(heading));
    s.u.uB.value.copy(s.u.uA.value).addScaledVector(fwd, len).normalize();
    s.t = 0;
    s.dur = 0.7 + Math.random() * 0.6;
    s.live = true;
    s.mesh.visible = true;
  }

  return {
    group,
    /** Bake one more strip of the sky cube. Returns true once all six faces are done. */
    bakeStep(renderer: WebGLRenderer) {
      if (step >= STEPS) return true;
      const prev = renderer.getRenderTarget();
      const face = Math.floor(step / STRIPS);
      const strip = step % STRIPS;
      const h = Math.ceil(size / STRIPS);
      cube.scissor.set(0, strip * h, size, Math.min(h, size - strip * h));
      cube.scissorTest = STRIPS > 1;
      bakeMat.uniforms.uFace.value = face;
      renderer.setRenderTarget(cube, face);
      renderer.render(bakeScene, bakeCam);
      renderer.setRenderTarget(prev);
      step++;
      return step >= STEPS;
    },
    get baked() {
      return step >= STEPS;
    },
    /** Start the bake over (for measuring it). */
    rebake() {
      step = 0;
    },
    /** Compile the bake shader in the background, against the cube it draws into. */
    compile(renderer: WebGLRenderer) {
      const prev = renderer.getRenderTarget();
      renderer.setRenderTarget(cube, 0);
      const job = renderer.compileAsync(bakeScene, bakeCam);
      renderer.setRenderTarget(prev);
      return job;
    },
    /** Shooting stars. camDir: where the camera looks. rush: 0..1 scroll speed. off: hide them (stills). */
    update(dt: number, camDir: Vector3, rush: number, off = false) {
      for (const s of streaks) {
        if (!s.live) continue;
        s.t += dt / s.dur;
        s.u.uHead.value = s.t * 1.55;
        s.u.uAmp.value = off ? 0 : Math.max(0, Math.min(1, s.t * 6) * (1 - Math.max(0, (s.t - 0.75) / 0.25)));
        if (s.t >= 1) {
          s.live = false;
          s.mesh.visible = false;
        }
      }
      if (off || !streaks.length) return;
      nextStreak -= dt * (1 + 3 * rush);
      if (nextStreak <= 0) {
        nextStreak = 6 + Math.random() * 9;
        launch(camDir);
      }
    },
    hideStreaks(hidden: boolean) {
      for (const s of streaks) s.mesh.visible = !hidden && s.live;
    },
    dispose() {
      cube.dispose();
      bakeMat.dispose();
      tri.dispose();
    },
  };
}
