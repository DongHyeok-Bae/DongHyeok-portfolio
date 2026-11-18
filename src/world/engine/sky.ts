// Night sky: gradient dome with the Milky Way, a few thousand stars, one guide star.
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  Group,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  SphereGeometry,
  type IUniform,
} from 'three';
import { COMMON_GLSL, OUT_GLSL } from './glsl';
import { STAR_DIR } from './layout';
import type { TierSpec } from '../config';

const R = 600;

// The band of the Milky Way: a great circle that rises from the north-east
// horizon, passes just behind the guide star and arches overhead to the west.
const dir = (azDeg: number, elDeg: number) => {
  const az = (azDeg * Math.PI) / 180;
  const el = (elDeg * Math.PI) / 180;
  return [Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)];
};
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: number[]) => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
};
const BAND_A = dir(15, 4);
const BAND_N = norm(cross(BAND_A, dir(-40, 66)));
const BAND_B = norm(cross(BAND_N, BAND_A));
const glv = (a: number[]) => `vec3(${a.map((n) => n.toFixed(5)).join(', ')})`;

const SKY_GLSL = /* glsl */ `
const vec3 BAND_N = ${glv(BAND_N)};
const vec3 BAND_A = ${glv(BAND_A)};
const vec3 BAND_B = ${glv(BAND_B)};
`;

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSky(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const group = new Group();

  // ── dome ───────────────────────────────────────────────────────────────
  const dome = new Mesh(
    new SphereGeometry(R, 32, 16),
    new ShaderMaterial({
      uniforms: shared,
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
        varying vec3 vDir;
        void main(){
          vec3 d = normalize(vDir);
          float up = max(d.y, 0.0);
          vec3 zen = vec3(0.0007, 0.0026, 0.0085);
          vec3 mid = vec3(0.0018, 0.0058, 0.0170);
          vec3 col = mix(mid, zen, smoothstep(0.0, 0.75, up));
          col = mix(col, HORIZON, pow(clamp(1.0 - up, 0.0, 1.0), 9.0));
          // moonlit haze toward the moon, low
          col += vec3(0.010, 0.016, 0.030)*pow(max(dot(d, normalize(vec3(MOON_DIR.x, 0.05, MOON_DIR.z))), 0.0), 6.0)*pow(clamp(1.0 - up, 0.0, 1.0), 3.0);

          // Milky Way
          float bd = dot(d, BAND_N);
          float along = atan(dot(d, BAND_B), dot(d, BAND_A));
          vec2 uv = vec2(along*2.6, bd*5.0);
          float cloud = fbm2(uv*1.9 + 4.0);
          float lanes = fbm2(uv*vec2(3.2, 6.5) + 21.0);
          float band = exp(-bd*bd*26.0);
          float core = exp(-bd*bd*120.0);
          float mw = band*(0.35 + 0.9*cloud) + core*0.5*cloud;
          mw *= 1.0 - 0.75*smoothstep(0.42, 0.72, lanes)*band;
          mw *= smoothstep(-0.02, 0.22, d.y);
          mw *= 1.0 + 1.9*uGrow;
          col += vec3(0.011, 0.017, 0.034)*mw + vec3(0.009, 0.007, 0.006)*core*cloud*smoothstep(0.0, 0.3, d.y)*(1.0 + 1.9*uGrow);
          // unresolved stars inside the band
          float dustStars = step(0.985, hash21(floor(vec2(along*520.0, bd*520.0))))*band;
          col += vec3(0.05, 0.06, 0.09)*dustStars*smoothstep(0.03, 0.25, d.y)*(1.0 + 2.0*uGrow);

          // light around the guide star
          float g = max(dot(d, STAR_DIR), 0.0);
          col += (vec3(0.010, 0.019, 0.045)*pow(g, 36.0) + vec3(0.04, 0.065, 0.13)*pow(g, 380.0))*(1.0 + 1.6*uGrow) + vec3(0.006, 0.010, 0.022)*pow(g, 7.0)*uGrow;

          // the river lights the low haze
          col += RIVER_COL*0.010*pow(clamp(1.0 - up, 0.0, 1.0), 14.0)*(0.6 + 0.4*sin(uFlow*0.4 + along*3.0));
          if (d.y < 0.0) col = mix(col, HORIZON*0.55, smoothstep(0.0, -0.12, d.y));
          gl_FragColor = worldOut(col, 1.0);
        }`,
    }),
  );
  dome.renderOrder = -10;
  dome.frustumCulled = false;
  group.add(dome);

  // ── stars ──────────────────────────────────────────────────────────────
  const n = spec.stars;
  const rnd = mulberry(20261118);
  const pos = new Float32Array(n * 3);
  const data = new Float32Array(n * 4); // size, brightness, warmth, twinkle phase
  for (let i = 0; i < n; i++) {
    let v: number[];
    if (rnd() < 0.42) {
      // gathered along the Milky Way
      const a = rnd() * Math.PI * 2;
      const off = (rnd() + rnd() + rnd() - 1.5) * 0.24;
      const c = Math.cos(a);
      const s = Math.sin(a);
      v = norm([
        BAND_A[0] * c + BAND_B[0] * s + BAND_N[0] * off,
        BAND_A[1] * c + BAND_B[1] * s + BAND_N[1] * off,
        BAND_A[2] * c + BAND_B[2] * s + BAND_N[2] * off,
      ]);
    } else {
      const y = rnd() * 1.04 - 0.04;
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      v = [Math.cos(a) * r, y, Math.sin(a) * r];
    }
    if (v[1] < -0.04) {
      v[1] = -v[1];
    }
    pos[i * 3] = v[0] * R * 0.98;
    pos[i * 3 + 1] = v[1] * R * 0.98;
    pos[i * 3 + 2] = v[2] * R * 0.98;
    const m = Math.pow(rnd(), 7); // most stars are faint
    data[i * 4] = 1.1 + m * 3.4;
    data[i * 4 + 1] = 0.35 + Math.pow(rnd(), 2.2) * 0.9 + m * 3.2;
    data[i * 4 + 2] = rnd();
    data[i * 4 + 3] = rnd() * 6.283;
  }
  const sg = new BufferGeometry();
  sg.setAttribute('position', new BufferAttribute(pos, 3));
  sg.setAttribute('aData', new BufferAttribute(data, 4));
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
        varying vec3 vCol;
        varying float vSoft;
        void main(){
          vec3 d = normalize(position);
          float tw = 0.5 + 0.5*sin(uTime*(0.6 + aData.z*1.7) + aData.w);
          float bright = aData.y*(0.72 + 0.28*tw*smoothstep(1.6, 3.2, aData.x) + 0.12*tw)*(1.0 + 0.5*uGrow);
          bright *= smoothstep(-0.01, 0.16, d.y);                     // the horizon dims them
          bright *= 1.0 - 0.75*pow(max(dot(d, STAR_DIR), 0.0), 220.0);  // room around the guide star
          vec3 cool = vec3(0.66, 0.78, 1.0), warm = vec3(1.0, 0.86, 0.70);
          vCol = mix(cool, mix(vec3(0.84, 0.88, 1.0), warm, smoothstep(0.78, 1.0, aData.z)), smoothstep(0.25, 0.8, aData.z))*bright;
          float size = aData.x*uPx*(1.0 + 0.10*uGrow);
          vSoft = size;
          gl_PointSize = max(size, 1.0);
          vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          p.z = p.w*0.99999;
          gl_Position = p;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec3 vCol;
        varying float vSoft;
        void main(){
          float r = length(gl_PointCoord - 0.5)*2.0;
          float a = vSoft < 1.6 ? 1.0 : exp(-r*r*3.2);
          a *= min(vSoft, 1.0);
          gl_FragColor = worldOut(vCol*a, 1.0);
        }`,
    }),
  );
  stars.renderOrder = -9;
  stars.frustumCulled = false;
  group.add(stars);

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
          mv.xy += position.xy*${(R * 0.2).toFixed(1)}*(1.0 + uGrow*1.5);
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
          float core = exp(-r*r*2600.0)*10.0;
          float halo = exp(-r*24.0)*0.42 + exp(-r*6.0)*0.022*(1.0 + uGrow);
          // four thin diffraction spikes
          vec2 a = abs(vUv);
          float spikes = (exp(-a.y*180.0)*exp(-a.x*5.5) + exp(-a.x*180.0)*exp(-a.y*8.0))*0.5;
          vec2 b = abs(mat2(0.7071, -0.7071, 0.7071, 0.7071)*vUv);
          spikes += (exp(-b.y*260.0)*exp(-b.x*14.0) + exp(-b.x*260.0)*exp(-b.y*14.0))*0.12;
          float edge = smoothstep(1.0, 0.6, r);
          vec3 col = (vec3(0.78, 0.87, 1.0)*(halo + spikes) + vec3(1.0)*core)*breath*edge*(1.0 + 0.6*uGrow);
          gl_FragColor = worldOut(col, 1.0);
        }`,
    }),
  );
  guide.position.set(STAR_DIR[0] * R * 0.97, STAR_DIR[1] * R * 0.97, STAR_DIR[2] * R * 0.97);
  guide.renderOrder = -8;
  guide.frustumCulled = false;
  group.add(guide);

  return { group };
}
