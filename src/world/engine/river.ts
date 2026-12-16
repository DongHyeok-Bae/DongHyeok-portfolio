// The gold dreamsand flow that crosses the desert where the river was (same course, see layout.ts
// riverZ / riverW, so the stairs still pass over it between 'products' and 'research').
// No water: nothing reflects, nothing is a surface. It is light carried along the channel:
//   bed    — a band laid on the channel floor (it follows the dunes' own bed shape): braided lanes of
//            current that weave in slow S-curves, gold threads drawn out along them, a broad glow,
//            glitter riding the current, and a soft flare where sand falling from the crumbling
//            steps lands. Additive: the sand of the bed shows through, lit gold.
//   grains — thousands of gold grains riding the braids, most near the floor, some lifted in slow
//            arcs (analytic: the whole flow is a function of time, no simulation).
//   puffs  — a few large, faint, soft clouds of dreamsand drifting with it (volume).
//   haze   — faint gold light hanging in the air above it.
// Everything scales with uFx.y (how bright the flow is in this chapter, config.ts SCENE_FX).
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
import { riverDz, riverW, riverZ, terrainH } from './layout';
import type { TierSpec } from '../config';

const HITS = 6;
const MARGIN = 3;
const spread = (u: number) => u * 90 + u * u * u * 760;

/** The braids: lanes of current weaving across the channel (fraction of the half-width). */
const WEAVE_GLSL = /* glsl */ `
float weave(float x, float k){
  return 0.55*sin(x*0.035 + uTime*0.11 + k*1.9) + 0.25*sin(x*0.083 - uTime*0.17 + 2.0 - k*2.7);
}
// the channel floor at a distance lat from the centre line (as layout.terrainH draws it)
float bedAt(float lat, float w){ return max((abs(lat) - w)*0.22, -1.3); }
`;

export function createFlow(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const group = new Group();

  // ── bed: a band over the channel floor ─────────────────────────────────
  const segs = spec.bloom ? 260 : 150;
  const cols = 11;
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
      const vx = x - s * inv * lat;
      const vz = z + inv * lat;
      pos[o] = vx;
      pos[o + 1] = terrainH(vx, vz) + 0.14;
      pos[o + 2] = vz;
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

  const hits = Array.from({ length: HITS }, () => new Vector4(0, 0, 1, 0));
  const bed = new Mesh(
    geo,
    new ShaderMaterial({
      uniforms: { ...shared, uHits: { value: hits } },
      defines: { ...defines, HITS: String(HITS) },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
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
        ${WEAVE_GLSL}
        uniform sampler2D tNoise;
        uniform vec4 uHits[HITS];
        varying vec3 vW;
        varying vec3 vF;
        float ridge(float n, float k){ return pow(clamp(1.0 - abs(2.0*n - 1.0), 0.0, 1.0), k); }
        void main(){
          float s = vF.x, d = vF.y, w = vF.z;
          float edge = w - abs(d);                       // metres in from the bank line
          float inside = smoothstep(-2.2, 2.5, edge);    // it thins out up the banks
          if (inside < 0.003) discard;
          float dist = length(uCam - vW);
          float centre = clamp(edge/w, 0.0, 1.0);

          // braided current: lanes of faster flow weaving across the channel
          float wv = weave(vW.x, 0.0);
          float lane = d/w - wv*0.7;
          float core = exp(-lane*lane*4.5);              // the main braid
          float speed = mix(0.35, 1.0, smoothstep(0.0, 0.6, centre))*(0.75 + 0.35*core);

          // filaments: long lines of sand running with the current, meandering slowly (the noise
          // barely changes along the flow, so its ridges are lines along it, never closed loops)
          vec2 qf = vec2(s*0.0032 + uTime*0.0015, lane*w*0.07);
          vec4 f = texture2D(tNoise, qf);
          vec4 f2 = texture2D(tNoise, qf*vec2(1.7, 2.3) + vec2(0.31, 0.57));
          // far away the lines merge into an even glow (a blurred ridge would light up everywhere)
          float cells = length(fwidth(qf))*16.0*2.3;
          float detail = 1.0 - smoothstep(0.3, 0.9, cells);
          float th = ridge(f.x, 10.0) + 0.55*ridge(f2.y, 16.0);
          th = mix(0.2, th, detail);
          // light travelling along them: pulses carried by the current (two speeds)
          vec4 pa = texture2D(tNoise, vec2((s - uFlow*4.4)*0.012, lane*w*0.035 + 0.2));
          vec4 pb = texture2D(tNoise, vec2((s - uFlow*2.6)*0.02, lane*w*0.05 + 0.6));
          float pulse = smoothstep(0.42, 0.85, mix(pb.x, pa.x, core));
          float cloud = smoothstep(0.25, 0.9, pa.z*0.6 + pb.w*0.4);

          vec3 col = FLOW_BODY*(0.08 + 0.92*cloud*cloud)*(0.3 + 0.7*centre)*(0.5 + 0.8*core)*0.4;
          // seen from afar (the threads merged) the whole current reads as one band of gold light
          // (and a little of it everywhere, so the channel itself is lit, not only its threads)
          float afar = max(1.0 - detail, smoothstep(25.0, 130.0, dist));
          col += FLOW_COL*(0.035 + afar*0.11 + (0.05 + afar*0.15)*core)*(0.35 + 0.65*centre)*(0.75 + 0.5*pulse);
          col += FLOW_COL*th*(0.25 + 1.1*pulse)*(0.25 + 0.75*centre)*(0.7 + 0.7*core)*1.15;
          col += DREAM_CORE*th*th*pulse*core*0.8*detail;

          // glitter riding the current
          vec2 cell = vec2((s - uFlow*4.2*speed)*1.6, lane*w*2.2);
          vec2 ci = floor(cell);
          vec2 cf = fract(cell) - 0.5 - (vec2(hash21(ci + 3.1), hash21(ci + 7.7)) - 0.5)*0.6;
          float hs = hash21(ci);
          float foot = dist/uProj;                       // metres per pixel here
          float sd = length(cf*vec2(0.62, 0.45));
          float sz = 0.03 + foot*0.9;
          float tw = 0.5 + 0.5*sin(uTime*(3.0 + 6.0*hs) + hs*70.0);
          float spark = step(0.9, hs)*smoothstep(sz, sz*0.3, sd)*(0.3 + tw*tw*tw)*(0.03/sz)*(1.0 - smoothstep(25.0, 90.0, dist));
          col += DREAM_CORE*spark*9.0*(0.4 + 0.6*centre);

          // the edges of the current glow a little along the banks
          col += FLOW_COL*exp(-max(edge, 0.0)*0.6)*0.12*(0.8 + 0.2*sin(uFlow*2.2 + s*1.3));

          // sand falling from the crumbling steps lands in a soft flare of light
          for (int i = 0; i < HITS; i++) {
            vec4 h = uHits[i];
            float rd = length(vW.xz - h.xy);
            float age = h.z;
            float f = exp(-rd*rd/(0.8 + age*9.0))*(1.0 - age)*(1.0 - age)*smoothstep(0.0, 0.06, age)*h.w;
            col += DREAM_GLOW*f*1.5;
          }

          col *= uFx.y*(1.0 + 0.5*uRush)*inside;
          gl_FragColor = worldGlow(fadeFog(col, vW));
        }`,
    }),
  );
  bed.renderOrder = 1;
  bed.frustumCulled = false;
  group.add(bed);

  // ── light hanging in the air above the flow ────────────────────────────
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
          cp[v * 3 + 1] = top ? 12 : -0.4;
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
          uniform sampler2D tNoise;
          varying vec2 vUv;
          varying vec3 vW;
          void main(){
            float up = 1.0 - vUv.y;
            float dist = length(uCam - vW);
            // (cheap factors first: what will not show is skipped before any texture is read)
            float k = up*up*smoothstep(0.0, 0.06, vUv.y + 0.02)*smoothstep(4.0, 22.0, dist)*(1.0 - smoothstep(180.0, 260.0, abs(vUv.x)));
            // seen from high above it is the flow itself that glows, not the air
            k *= 1.0 - smoothstep(0.25, 0.7, abs(normalize(uCam - vW).y));
            if (k*uFx.y < 0.01) discard;
            // dreamsand lifting off the flow in slow wisps
            vec4 n = texture2D(tNoise, vec2(vUv.x*0.0045 - uFlow*0.004, vUv.y*0.16 - uTime*0.007));
            vec4 m = texture2D(tNoise, vec2(vUv.x*0.013 + 0.5, vUv.y*0.3 - uTime*0.012));
            float wisp = n.x*0.65 + m.y*0.35;
            float a = k*(0.2 + 0.8*wisp*wisp*1.6);
            gl_FragColor = worldGlow(mix(FLOW_COL, DREAM_GLOW, 0.3)*a*0.05*uFx.y*(1.0 + 0.5*uRush));
          }`,
      }),
    );
    haze.renderOrder = 2;
    haze.frustumCulled = false;
    group.add(haze);
  }

  // ── grains and puffs riding the braids ─────────────────────────────────
  const riders = (count: number, puff: boolean) => {
    const seed = new Float32Array(count * 3);
    const rnd = new Float32Array(count * 4);
    for (let i = 0; i < count * 3; i++) seed[i] = Math.random();
    for (let i = 0; i < count * 4; i++) rnd[i] = Math.random();
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(seed, 3));
    g.setAttribute('aRnd', new BufferAttribute(rnd, 4));
    const pts = new Points(
      g,
      new ShaderMaterial({
        uniforms: shared,
        defines: { ...defines, ...(puff ? { PUFF: '' } : {}) },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: /* glsl */ `
          ${COMMON_GLSL}
          ${WEAVE_GLSL}
          attribute vec4 aRnd;
          varying vec3 vC;
          varying float vR;
          #define FLOW_SPAN 170.0
          void main(){
            vec3 r = position;
            float strand = floor(r.x*5.0);
            float speed = (0.65 + 0.7*aRnd.x)*(0.85 + 0.15*sin(strand*1.3));
            #ifdef PUFF
            speed *= 0.55;
            #endif
            float x = mod(r.y*2.0*FLOW_SPAN + uFlow*4.0*speed, 2.0*FLOW_SPAN) - FLOW_SPAN;
            float w = riverW(x);
            float jit = (aRnd.y - 0.5)*(0.25 + 0.6*aRnd.z);
            float lat = clamp(weave(x, strand)*0.7 + jit, -0.92, 0.92)*w;
            float sl = riverDz(x);
            float inv = inversesqrt(1.0 + sl*sl);
            float floor_ = bedAt(lat, w);
            #ifdef PUFF
            float y = floor_ + 0.7 + 1.1*aRnd.w + 0.25*sin(uTime*0.4 + r.z*30.0);
            float world = 1.6 + 1.8*aRnd.z;
            #else
            float lift = pow(aRnd.w, 3.0)*2.4;
            float hop = max(sin(x*0.09 + r.z*20.0 + uTime*(0.5 + aRnd.x)), 0.0);
            float y = floor_ + 0.1 + lift*(0.55 + 0.45*hop) + 0.04*sin(uTime*2.0 + r.z*40.0);
            float world = 0.018 + 0.03*aRnd.z*aRnd.z;
            #endif
            vec3 wp = vec3(x - sl*inv*lat, y, riverZ(x) + inv*lat);
            vec4 mv = viewMatrix*vec4(wp, 1.0);
            float depth = max(-mv.z, 0.1);
            float px = world*uProj/depth;            // radius, pixels
            float ends = smoothstep(FLOW_SPAN, FLOW_SPAN*0.82, abs(x));
            #ifdef PUFF
            float rp = clamp(px, 1.0, 0.06*uRes.y);
            float e = min(1.0, px/rp)*smoothstep(3.0, 9.0, depth);
            vec3 col = mix(FLOW_BODY, DREAM_GOLD*0.25, aRnd.x)*0.22;
            #else
            float rp = clamp(px, 0.7, 5.0);
            float e = min(1.0, px*px/(rp*rp))*smoothstep(0.8, 3.0, depth);
            float tw = 0.5 + 0.5*sin(uTime*(2.0 + 6.0*aRnd.x) + r.z*50.0);
            vec3 col = mix(DREAM_GOLD, DREAM_CORE, aRnd.w*aRnd.w)*(1.1 + 2.4*tw*tw*tw);
            #endif
            col *= e*ends*uFx.y*(1.0 + 0.6*uRush);
            vC = fadeFog(col, wp);
            vR = r.z;
            gl_PointSize = min(rp*2.0 + 1.0, 256.0);
            if (e*ends < 0.002) mv.z = 1e5;
            gl_Position = projectionMatrix*mv;
          }`,
        fragmentShader: /* glsl */ `
          ${COMMON_GLSL}
          ${OUT_GLSL}
          uniform sampler2D tNoise;
          varying vec3 vC;
          varying float vR;
          void main(){
            vec2 q = gl_PointCoord - 0.5;
            float r2 = dot(q, q)*4.0;
            if (r2 > 1.0) discard;
            #ifdef PUFF
            float a = exp(-r2*3.0)*(1.0 - r2)*(0.5 + texture2D(tNoise, q*0.4 + vR*9.0).r);
            #else
            float a = exp(-r2*5.0)*0.7 + exp(-r2*25.0)*1.2;
            #endif
            gl_FragColor = worldGlow(vC*a);
          }`,
      }),
    );
    pts.renderOrder = puff ? 2 : 3;
    pts.frustumCulled = false;
    return pts;
  };
  if (spec.flowGrains > 0) group.add(riders(spec.flowGrains, false));
  if (spec.flowPuffs > 0) group.add(riders(spec.flowPuffs, true));

  // ── impacts ────────────────────────────────────────────────────────────
  let next = 0;
  let clock = 0;
  return {
    group,
    /** Falling sand lands around (x, z): a soft flare there now and then. */
    update(dt: number, x: number, z: number, amount: number) {
      for (const h of hits) h.z = Math.min(1, h.z + dt / 2.2);
      clock -= dt * (0.6 + amount * 2.2);
      if (clock <= 0 && amount > 0.02) {
        clock = 0.35 + Math.random() * 0.5;
        const h = hits[next];
        next = (next + 1) % HITS;
        h.set(x + (Math.random() - 0.5) * 5, z + (Math.random() - 0.5) * 7, 0, 0.5 + 0.5 * Math.random());
      }
    },
  };
}
