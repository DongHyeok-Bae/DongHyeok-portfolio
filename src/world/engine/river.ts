// The blue-glowing river: a strip that follows the centre line, shaded as flowing
// light (two-phase flow so the pattern never stretches), plus motes of light that
// ride the current and rings where falling sand meets the water.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  Mesh,
  Points,
  ShaderMaterial,
  Vector4,
  type IUniform,
} from 'three';
import { COMMON_GLSL, OUT_GLSL } from './glsl';
import { riverDz, riverW, riverZ } from './layout';
import type { TierSpec } from '../config';

export const RING_COUNT = 6;
const MARGIN = 2;
const spread = (u: number) => u * 90 + u * u * u * 760;

export function createRiver(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const group = new Group();

  // ── water ──────────────────────────────────────────────────────────────
  const segs = spec.bloom ? 260 : 150;
  const cols = 5;
  const pos = new Float32Array((segs + 1) * cols * 3);
  const flow = new Float32Array((segs + 1) * cols * 3); // arc length, lateral metres, half width
  let arc = 0;
  let px = 0;
  let pz = 0;
  for (let i = 0; i <= segs; i++) {
    const x = spread((i / segs) * 2 - 1);
    const z = riverZ(x);
    if (i > 0) arc += Math.hypot(x - px, z - pz);
    px = x;
    pz = z;
    const s = riverDz(x);
    const inv = 1 / Math.sqrt(1 + s * s);
    const w = riverW(x);
    for (let c = 0; c < cols; c++) {
      const t = (c / (cols - 1)) * 2 - 1;
      const lat = t * (w + MARGIN);
      const o = (i * cols + c) * 3;
      pos[o] = x - s * inv * lat;
      pos[o + 1] = 0;
      pos[o + 2] = z + inv * lat;
      flow[o] = arc;
      flow[o + 1] = lat;
      flow[o + 2] = w;
    }
  }
  const index: number[] = [];
  for (let i = 0; i < segs; i++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = i * cols + c;
      const b = a + cols;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aFlow', new BufferAttribute(flow, 3));
  geo.setIndex(index);

  const rings = Array.from({ length: RING_COUNT }, () => new Vector4(0, 0, 1, 0));
  const waterUniforms = { ...shared, uRings: { value: rings } };
  const water = new Mesh(
    geo,
    new ShaderMaterial({
      uniforms: waterUniforms,
      defines: { ...defines, ...(spec.rings ? { RINGS: RING_COUNT } : {}) },
      transparent: true,
      vertexShader: /* glsl */ `
        attribute vec3 aFlow;
        varying vec3 vW;
        varying vec3 vF;
        void main(){
          vW = position;
          vF = aFlow;
          gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        #ifdef RINGS
        uniform vec4 uRings[RINGS];
        #endif
        varying vec3 vW;
        varying vec3 vF;

        // threads of light (x) and broad luminous clouds (y), drawn out along the current
        vec2 lights(vec2 u){
          vec2 q = vec2(u.x*0.075, u.y*0.62);
          float bend = vnoise(q*0.6 + 3.0);
          float n1 = vnoise(q + vec2(0.0, bend*1.7));
          float n2 = vnoise(q*vec2(2.1, 2.9) + vec2(11.3, bend));
          float fil = pow(clamp(1.0 - abs(2.0*n1 - 1.0), 0.0, 1.0), 9.0) + 0.5*pow(clamp(1.0 - abs(2.0*n2 - 1.0), 0.0, 1.0), 11.0);
          return vec2(fil, vnoise(q*vec2(0.5, 0.42) + 5.0));
        }
        void main(){
          float s = vF.x, d = vF.y, w = vF.z;
          float edge = w - abs(d);
          float lap = 0.32*vnoise(vec2(s*0.55, uFlow*0.45)) + 0.16*sin(uFlow*1.3 + s*0.45);
          float alpha = smoothstep(-0.3, 0.45, edge + lap);
          if (alpha < 0.004) discard;
          vec3 toCam = uCam - vW;
          float dist = length(toCam);
          vec3 V = toCam/dist;

          float centre = clamp(edge/w, 0.0, 1.0);
          float speed = mix(0.28, 1.0, smoothstep(0.0, 0.7, centre));
          float cyc = uFlow*0.22;
          float p0 = fract(cyc), p1 = fract(cyc + 0.5);
          float w0 = 1.0 - abs(2.0*p0 - 1.0);
          vec2 base = vec2(s, d + 0.7*sin(s*0.11 + uFlow*0.5));
          float reach = 18.0*speed;
          vec2 l0 = lights(base - vec2(reach*(p0 - 0.5), 0.0));
          vec2 l1 = lights(base - vec2(reach*(p1 - 0.5), 0.0) + 37.0);
          vec2 l = mix(l1, l0, w0);
          // far away the threads merge into an even glow
          // far away the fine threads merge, but broad streaks of current still read
          float detail = 1.0 - smoothstep(30.0, 150.0, dist);
          vec2 lc = vec2(0.25, 0.5);
          #ifndef LITE
          if (detail < 0.98) lc = lights(vec2((s - uFlow*3.3)*0.34, base.y*0.55) + 91.0);
          #else
          lc = vec2(0.12 + 0.3*vnoise(vec2((s - uFlow*3.3)*0.05, base.y*0.6)), 0.5);
          #endif
          float fil = mix(0.10 + lc.x*0.85, l.x, detail), cloud = mix(lc.y, l.y, 0.3 + 0.7*detail);
          // threads come and go along their length; specks of light ride in the bright water
          fil *= 0.35 + 0.9*vnoise(vec2((base.x - uFlow*3.0*speed)*0.09, base.y*0.35 + 7.0));

          // lanes: the current runs brighter in some bands than others
          float lane = 0.55 + 0.45*sin(d*0.85 + 3.0*vnoise(vec2(s*0.035, 2.0)) + 1.5*cloud);

          vec3 deep = vec3(0.0015, 0.020, 0.058);
          vec3 body = vec3(0.008, 0.150, 0.300);
          vec3 col = mix(deep, body, clamp(cloud*0.9*lane + 0.28*centre, 0.0, 1.0));
          col += RIVER_COL*fil*(0.25 + 0.75*lane)*(0.3 + 0.7*centre)*1.25;
          col += vec3(0.50, 0.95, 1.0)*fil*fil*lane*0.5;

          // stirred water at the banks glows brighter
          float bank = exp(-max(edge, 0.0)*0.9)*(0.7 + 0.3*sin(uFlow*2.2 + s*1.3));
          col += RIVER_COL*bank*0.55;

          #ifdef RINGS
          for (int i = 0; i < RINGS; i++) {
            vec4 r = uRings[i];
            float rd = length(vW.xz - r.xy);
            float front = r.z*6.5;
            float band = exp(-(rd - front)*(rd - front)*2.2) + 0.5*exp(-(rd - front*0.55)*(rd - front*0.55)*3.0);
            col += vec3(0.5, 0.95, 1.0)*band*(1.0 - r.z)*(1.0 - r.z)*smoothstep(0.0, 0.1, r.z)*r.w*1.5;
          }
          #endif

          // the surface also mirrors the night sky and the moon
          vec2 wn = vec2(vnoise(base*vec2(0.9, 1.6) - vec2(uFlow*2.0, 0.0)), vnoise(base*vec2(0.7, 1.9) + vec2(-uFlow*1.6, 9.0))) - 0.5;
          vec3 N = normalize(vec3(wn.x*0.5, 1.0, wn.y*0.5));
          float fr = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 5.0);
          col = mix(col, col*0.6 + HORIZON*1.5, fr*0.5);

          col *= 1.0 + 0.55*uRush;
          col = applyFog(col, vW);
          gl_FragColor = worldOut(col, alpha);
        }`,
    }),
  );
  water.renderOrder = 1;
  water.frustumCulled = false;
  group.add(water);

  // ── light hanging in the air above the water ───────────────────────────
  if (spec.bloom) {
    const cseg = 120;
    const lines = spec.msaa >= 4 ? [-0.9, -0.35, 0.35, 0.9] : [-0.6, 0.6];
    const cp = new Float32Array((cseg + 1) * 2 * lines.length * 3);
    const cu = new Float32Array((cseg + 1) * 2 * lines.length * 2);
    const ci: number[] = [];
    let v = 0;
    for (const t of lines) {
      const start = v;
      for (let i = 0; i <= cseg; i++) {
        const x = ((i / cseg) * 2 - 1) * 260;
        const sl = riverDz(x);
        const inv = 1 / Math.sqrt(1 + sl * sl);
        const lat = t * riverW(x);
        for (let top = 0; top < 2; top++) {
          cp[v * 3] = x - sl * inv * lat;
          cp[v * 3 + 1] = top ? 14 : 0.05;
          cp[v * 3 + 2] = riverZ(x) + inv * lat;
          cu[v * 2] = x;
          cu[v * 2 + 1] = top;
          v++;
        }
        if (i < cseg) {
          const a = start + i * 2;
          ci.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
        }
      }
    }
    const cg = new BufferGeometry();
    cg.setAttribute('position', new BufferAttribute(cp, 3));
    cg.setAttribute('uv', new BufferAttribute(cu, 2));
    cg.setIndex(ci);
    const haze = new Mesh(
      cg,
      new ShaderMaterial({
        uniforms: shared,
        defines,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        blending: AdditiveBlending,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vW;
          void main(){ vUv = uv; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          ${COMMON_GLSL}
        ${OUT_GLSL}
          varying vec2 vUv;
          varying vec3 vW;
          void main(){
            float up = 1.0 - vUv.y;
            // mist lifting off the water in slow wisps
            float n = vnoise(vec2(vUv.x*0.07 - uFlow*0.05, vUv.y*2.6 - uTime*0.10))*0.65
                    + vnoise(vec2(vUv.x*0.21 + 9.0, vUv.y*5.0 - uTime*0.17))*0.35;
            float a = up*up*(0.22 + 0.78*n*n*1.6)*smoothstep(0.0, 0.06, vUv.y + 0.02);
            float dist = length(uCam - vW);
            a *= smoothstep(4.0, 22.0, dist)*(1.0 - smoothstep(180.0, 260.0, abs(vUv.x)));
            // seen from high above it is the water itself that glows, not the air
            a *= 1.0 - smoothstep(0.25, 0.7, abs(normalize(uCam - vW).y));
            gl_FragColor = worldOut(mix(RIVER_COL, vec3(0.35, 0.8, 1.0), 0.3)*a*0.085*(1.0 + 0.5*uRush), 1.0);
          }`,
      }),
    );
    haze.renderOrder = 2;
    haze.frustumCulled = false;
    group.add(haze);
  }

  // ── motes of light riding the current ──────────────────────────────────
  const n = spec.riverMotes;
  const seedPos = new Float32Array(n * 3);
  const rnd = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    seedPos[i * 3] = Math.random() * 2 - 1; // along, -1..1 of the span
    const lat = Math.random() * 2 - 1;
    seedPos[i * 3 + 1] = Math.sign(lat) * Math.pow(Math.abs(lat), 0.8); // across
    seedPos[i * 3 + 2] = 0;
    rnd[i * 3] = Math.random();
    rnd[i * 3 + 1] = Math.random();
    rnd[i * 3 + 2] = Math.random();
  }
  const mg = new BufferGeometry();
  mg.setAttribute('position', new BufferAttribute(seedPos, 3));
  mg.setAttribute('aRnd', new BufferAttribute(rnd, 3));
  const motes = new Points(
    mg,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        attribute vec3 aRnd;
        varying float vA;
        #define SPAN_X 150.0
        void main(){
          float lat = position.y;
          float speed = mix(0.28, 1.0, smoothstep(0.0, 0.7, 1.0 - abs(lat)))*(0.75 + 0.5*aRnd.x);
          float x = mod(position.x*SPAN_X + uFlow*3.96*speed + SPAN_X, 2.0*SPAN_X) - SPAN_X;
          float sl = riverDz(x);
          float inv = inversesqrt(1.0 + sl*sl);
          float l = lat*(riverW(x) - 0.4) + 0.7*sin(x*0.11 + uFlow*0.5);
          vec3 wp = vec3(x - sl*inv*l, 0.05 + 0.03*sin(uTime*2.0 + aRnd.y*40.0), riverZ(x) + inv*l);
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          float size = (0.10 + 0.22*aRnd.z*aRnd.z)*uProj/max(-mv.z, 0.1);
          float tw = 0.55 + 0.45*sin(uTime*(1.5 + 3.0*aRnd.y) + aRnd.x*50.0);
          float ends = smoothstep(SPAN_X, SPAN_X*0.8, abs(x));
          vA = tw*ends*min(size, 1.0)*(0.5 + 0.9*aRnd.z)*(1.0 + uRush);
          gl_PointSize = clamp(size, 1.0, 14.0);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying float vA;
        void main(){
          float r = length(gl_PointCoord - 0.5)*2.0;
          float a = exp(-r*r*4.0)*vA;
          gl_FragColor = worldOut(vec3(0.42, 0.93, 1.0)*a*1.6, 1.0);
        }`,
    }),
  );
  motes.renderOrder = 2;
  motes.frustumCulled = false;
  if (n > 0) group.add(motes);

  // ── impacts ────────────────────────────────────────────────────────────
  let next = 0;
  let clock = 0;
  return {
    group,
    /** Falling sand lands around (x, z): light a ring there now and then. */
    update(dt: number, x: number, z: number, amount: number) {
      for (const r of rings) r.z = Math.min(1, r.z + dt / 2.6);
      clock -= dt * (0.6 + amount * 2.2);
      if (clock <= 0 && amount > 0.02) {
        clock = 0.35 + Math.random() * 0.5;
        const r = rings[next];
        next = (next + 1) % RING_COUNT;
        r.set(x + (Math.random() - 0.5) * 5, z + (Math.random() - 0.5) * 7, 0, 0.5 + 0.5 * Math.random());
      }
    },
  };
}
