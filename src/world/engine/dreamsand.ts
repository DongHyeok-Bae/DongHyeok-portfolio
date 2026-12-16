// The dreamsand swarm: tens of thousands of gold grains simulated on the GPU (GPUComputationRenderer,
// from three's examples: no new package). Two float textures, n × n: position (+ life) and velocity.
//
// Every grain has a part, picked by a hash of its index (so the draw knows it too):
//   build   — swirls in from upwind and below onto the edges of the steps that are gathering
//   crumble — breaks off the steps falling apart behind the walker, and falls away on the wind
//   stream  — rides one of the light ribbons (ribbons.ts) from its tail to its head, circling it
//   star    — rises from the stairs ahead toward the guide star; near the top (converge) most grains
//             take this part and are drawn into one column that vanishes into the star
// All of them are pushed by curl noise (a swirl that neither bunches nor spreads them), and fast
// scrolling (uRush) throws them out from the stairs in a burst.
//
// Drawn twice from the same textures, additive and HDR: small sparkles stretched along their speed
// into short trails, and (the first `puffs` grains) large soft puffs that give the swarm volume.
//
// Positions are kept relative to a point that follows the walker (uOrigin), so half-float targets
// keep enough precision where full float is missing. With neither, there is no swarm (the stairs'
// own analytic grains remain).
import {
  AdditiveBlending,
  BufferAttribute,
  Camera,
  FloatType,
  HalfFloatType,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  BufferGeometry,
  Scene,
  ShaderMaterial,
  Vector3,
  type IUniform,
  type WebGLRenderer,
} from 'three';
import { GPUComputationRenderer, type Variable } from 'three/examples/jsm/misc/GPUComputationRenderer.js';
import { COMMON_GLSL, CURL_GLSL, OUT_GLSL } from './glsl';
import { stairPos } from './layout';
import { RIBBON_MAX, ROUTE_TEX, type Ribbons } from './ribbons';
import type { TierSpec } from '../config';

/** What the simulation and the draw both need to know about a grain. */
const GRAIN_GLSL = /* glsl */ `
#define RIB ${RIBBON_MAX}
#define ROUTE_N ${ROUTE_TEX}
#define BUILD 0.0
#define CRUMBLE 1.0
#define STREAM 2.0
#define STAR 3.0
uniform vec4 uRibS[RIB];   // per ribbon: head arc (m), drawn length (m), alpha, route length (m)
uniform float uRibN;       // ribbons being drawn
float gh(float id, float k){ return hash11(id*0.7131 + k*17.37); }
float roleOf(float id){
  float r = gh(id, 1.0);
  float star = 0.12 + 0.55*uFx.w;
  if (r > 1.0 - star) return STAR;
  r /= 1.0 - star;
  return r < 0.3 ? BUILD : r < 0.48 ? CRUMBLE : STREAM;
}
float ribbonOf(float id){ float n = max(ceil(uRibN), 1.0); return min(floor(gh(id, 2.0)*n), n - 1.0); }
`;

const SIM_GLSL = /* glsl */ `
${COMMON_GLSL}
${CURL_GLSL}
${GRAIN_GLSL}
uniform sampler2D tRoute;
uniform vec3 uOrigin;      // where positions are measured from (follows the walker)
uniform vec3 uShift;       // how far it moved since the last step
uniform float uSimT;
uniform float uDt;
uniform float uFirst;

float pid(){ return floor(gl_FragCoord.y)*resolution.x + floor(gl_FragCoord.x); }
// fresh random numbers each time a grain is born again
float rh(float id, float k){ return hash11(id*0.5173 + k*29.41 + floor(uSimT*9.0)*3.917); }

float lifeSpan(float id, float role){
  float h = gh(id, 5.0);
  return role == STREAM ? 5.0 + 4.0*h : role == STAR ? 4.0 + 5.0*h : role == CRUMBLE ? 2.2 + 1.8*h : 2.6 + 3.0*h;
}

vec4 routeAt(float r, float arc){
  vec4 S = uRibS[int(r)];
  float u = clamp(arc/max(S.w, 1.0), 0.0, 1.0)*float(ROUTE_N - 1);
  float i = floor(u);
  float y = (r + 0.5)/float(RIB);
  vec4 a = texture2D(tRoute, vec2((i + 0.5)/float(ROUTE_N), y));
  vec4 b = texture2D(tRoute, vec2((min(i + 1.0, float(ROUTE_N - 1)) + 0.5)/float(ROUTE_N), y));
  return mix(a, b, u - i);
}

// a point on an edge of block i: the rim of the tread or a corner running down (u along it)
vec3 edgePoint(float i, float e, float u){
  float T = stepThick(i);
  vec3 l;
  if (e < 0.25) l = vec3((u - 0.5)*STEP_W, 0.0, BLOCK_D*0.5);
  else if (e < 0.5) l = vec3((u - 0.5)*STEP_W, 0.0, -BLOCK_D*0.5);
  else if (e < 0.75) l = vec3(sign(e - 0.625)*STEP_W*0.5, 0.0, (u - 0.5)*BLOCK_D);
  else l = vec3(sign(e - 0.875)*STEP_W*0.5, -u*T, sign(fract(e*8.0) - 0.5)*BLOCK_D*0.5);
  return stepToWorld(i, l);
}
float buildStep(float id){ return clamp(floor(uWalker + LEAD - 3.0 + gh(id, 3.0)*(SPAN + 6.0)), 1.0, N_STEPS - 1.0); }
float crumbleStep(float id){ return max(1.0, floor(uWalker - 0.6 - rh(id, 2.0)*5.5)); }

// the ribbon a streaming grain circles: centre, and an offset round it
vec3 aroundRibbon(float id, float life, inout float on){
  float r = ribbonOf(id);
  vec4 S = uRibS[int(r)];
  on = S.z;
  float arc = S.x - S.y*clamp(life, 0.0, 1.0);    // from the tail (born) to the head (gone)
  vec3 c = routeAt(r, arc).xyz;
  vec3 T = routeAt(r, arc + 1.0).xyz - c;
  T = normalize(T + vec3(1e-5));
  vec3 A = cross(T, vec3(0.0, 1.0, 0.0));
  A = length(A) < 1e-3 ? vec3(1.0, 0.0, 0.0) : normalize(A);
  vec3 B = cross(T, A);
  float ang = gh(id, 3.0)*6.2832 + uSimT*(0.6 + 1.4*gh(id, 4.0))*(gh(id, 6.0) > 0.5 ? 1.0 : -1.0);
  float rad = 0.12 + 1.4*gh(id, 7.0)*gh(id, 7.0);
  return c + (A*cos(ang) + B*sin(ang))*rad;
}

// the star-bound rise in a few plumes from the stairs ahead (coherent streams, not scattered grains)
vec3 plumeBase(float id){
  float k = floor(gh(id, 19.0)*3.0);
  vec3 b = stairPos(clamp(uWalker + 5.0 + k*9.0, 0.0, N_STEPS));
  return b + vec3((k - 1.0)*2.2, 0.4, 0.0);
}

bool reborn(float id, float life, vec3 p){
  return uFirst > 0.5 || life <= 0.0 || length(p - uOrigin) > 95.0;
}

vec3 spawnPos(float id, float role, float life){
  vec3 rnd = vec3(rh(id, 3.0), rh(id, 4.0), rh(id, 5.0)) - 0.5;
  vec3 at = vec3(0.0);
  float on = 0.0;
  if (role == BUILD) {
    vec3 e = edgePoint(buildStep(id), gh(id, 8.0), rh(id, 6.0));
    at = e + rnd*vec3(7.0, 3.0, 7.0) - vec3(WIND.x, 0.0, WIND.y)*(1.5 + 3.0*rh(id, 7.0)) - vec3(0.0, 1.2, 0.0);
  } else if (role == CRUMBLE) {
    float i = crumbleStep(id);
    at = stepToWorld(i, vec3(rnd.x*STEP_W, -(rnd.y + 0.5)*0.8*stepThick(i), rnd.z*BLOCK_D));
  } else if (role == STREAM) {
    at = aroundRibbon(id, life, on);
  } else {
    at = plumeBase(id) + rnd*vec3(2.2, 1.0, 2.2);
  }
  return at;
}
`;

const VEL_SHADER = /* glsl */ `
${SIM_GLSL}
void main(){
  vec2 uv = gl_FragCoord.xy/resolution.xy;
  vec4 P = texture2D(tPos, uv);
  vec4 V = texture2D(tVel, uv);
  float id = pid();
  float role = roleOf(id);
  float life = P.w - uDt/lifeSpan(id, role);
  vec3 p = P.xyz + uOrigin - uShift;
  if (reborn(id, life, p)) {
    vec3 v0 = (vec3(rh(id, 8.0), rh(id, 9.0), rh(id, 10.0)) - 0.5)*1.2;
    if (role == CRUMBLE) {
      float i = crumbleStep(id);
      vec3 out_ = p - stairPos(i + 0.5);
      v0 += normalize(vec3(out_.x, 0.0, 0.0) + vec3(0.0, 0.4, 0.0) + 1e-4)*0.8;
    }
    if (role == STAR) v0 += STAR_DIR*1.2;
    gl_FragColor = vec4(v0, 0.0);
    return;
  }
  vec3 acc = vec3(0.0);
  float drag = 0.8;
  if (role == BUILD) {
    // drawn into a loose cloud round an edge of a gathering step, sliding along it
    vec3 e = edgePoint(buildStep(id), gh(id, 8.0), fract(gh(id, 9.0) + uSimT*0.05*(gh(id, 10.0) - 0.5)));
    float ang = gh(id, 16.0)*6.2832 + uSimT*(0.5 + gh(id, 17.0));
    e += vec3(cos(ang), sin(ang*0.7)*0.6, sin(ang))*(0.08 + 0.7*gh(id, 18.0)*gh(id, 18.0));
    vec3 d = e - p;
    float dl = length(d);
    acc += d/(dl + 1e-3)*min(dl, 4.0)*4.0;
    drag = 3.6;
  } else if (role == STREAM) {
    float on = 0.0;
    vec3 c = aroundRibbon(id, life, on);
    vec3 d = c - p;
    float dl = length(d);
    acc += d/(dl + 1e-3)*min(dl, 6.0)*5.0*step(0.01, on);
    drag = 3.8;
  } else if (role == CRUMBLE) {
    acc += vec3(WIND.x*0.9, -3.2, WIND.y*0.9);
    drag = 0.55;
  } else {
    // up toward the star in a plume, held round its axis; near the top, drawn into the column
    // above the last step, whose far end is the star
    acc += STAR_DIR*(1.4 + 2.6*uFx.w);
    vec3 b = plumeBase(id);
    vec3 ax = b + STAR_DIR*max(dot(p - b, STAR_DIR), 0.0);
    acc += (ax - p)*mix(0.7, 0.12, uFx.w);
    drag = 1.1;
  }
  // a broad swirl (neighbours move together: streams, not noise)
  float swirl = role == STREAM ? 1.0 : role == BUILD ? 1.5 : role == CRUMBLE ? 1.7 : 1.5;
  acc += curlNoise(p*0.075 + vec3(0.0, -uSimT*0.09, uSimT*0.04))*swirl*(1.0 + 2.5*uRush);
  // fast scrolling throws half of them out from the stairs
  vec3 sp = stairPos(clamp(-p.z, 0.0, N_STEPS));
  vec3 out_ = p - sp;
  out_.z *= 0.2;
  acc += normalize(out_ + vec3(0.0, 0.35, 0.0) + 1e-4)*uRush*7.0*step(0.5, gh(id, 11.0));
  vec3 v = V.xyz + (acc - V.xyz*drag)*uDt;
  float s = length(v);
  if (s > 10.0) v *= 10.0/s;
  gl_FragColor = vec4(v, 0.0);
}`;

const POS_SHADER = /* glsl */ `
${SIM_GLSL}
void main(){
  vec2 uv = gl_FragCoord.xy/resolution.xy;
  vec4 P = texture2D(tPos, uv);
  vec4 V = texture2D(tVel, uv);
  float id = pid();
  float role = roleOf(id);
  float life = P.w - uDt/lifeSpan(id, role);
  vec3 p = P.xyz + uOrigin - uShift;
  if (reborn(id, life, p)) {
    // at the very start, a random age each, so they do not all go at once
    float l = uFirst > 0.5 ? gh(id, 12.0) : 1.0;
    gl_FragColor = vec4(spawnPos(id, role, l) - uOrigin, l);
    return;
  }
  p += V.xyz*uDt;
  gl_FragColor = vec4(p - uOrigin, life);
}`;

const DRAW_VERT = /* glsl */ `
${COMMON_GLSL}
${GRAIN_GLSL}
uniform sampler2D tPos;
uniform sampler2D tVel;
uniform vec3 uOrigin;
uniform float uStretch;
attribute vec3 aRef;   // texel centre (uv), grain index
varying vec3 vQ;       // x along, y across (in radii), z half the length of the trail (radii)
varying vec3 vC;
varying float vSeed;
void main(){
  float id = aRef.z;
  vec4 P = texture2D(tPos, aRef.xy);
  vec4 V = texture2D(tVel, aRef.xy);
  float role = roleOf(id);
  float awake = step(gh(id, 13.0), uFx.x);
  float life = P.w;
  float a = awake*smoothstep(0.0, 0.12, life)*smoothstep(1.0, 0.88, life);
  // a streaming grain fades with its ribbon toward the tail (life 1 = the tail, 0 = the head)
  if (role == STREAM) a *= uRibS[int(ribbonOf(id))].z*mix((1.0 - life)*(1.0 - life)*1.4, 1.0 - smoothstep(0.7, 1.0, life), uFx.w);
  vec3 wp = P.xyz + uOrigin;
  vec4 mv = viewMatrix*vec4(wp, 1.0);
  float depth = -mv.z;
  vQ = vec3(0.0);
  vC = vec3(0.0);
  vSeed = 0.0;
  if (a < 0.01 || depth < 0.25) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec4 c0 = projectionMatrix*mv;
  vec2 half_ = 0.5*uRes;
  vec2 s0 = c0.xy/c0.w*half_;
  float h1 = gh(id, 14.0), h2 = gh(id, 15.0);
  vSeed = h2;
  #ifdef PUFF
  float world = 0.55 + 0.9*h1;
  float len = 0.0;
  #else
  float world = 0.010 + 0.018*h1*h1;
  // the trail: the grain's own motion, plus the camera's when it flies past (seen from the eye, a
  // grain that stands still moves against the camera)
  vec3 vv = (viewMatrix*vec4(V.xyz - uCamVel*0.8, 0.0)).xyz;
  vec4 c1 = projectionMatrix*(mv - vec4(vv*uStretch*(role == CRUMBLE ? 0.5 : 1.0)*(1.0 + 1.5*uRush), 0.0));
  vec2 s1 = c1.w > 0.05 ? c1.xy/c1.w*half_ : s0;
  vec2 dd = s0 - s1;
  float len = min(length(dd), 26.0);
  #endif
  float px = world*uProj/depth;
  #ifdef PUFF
  float r = clamp(px, 1.0, 0.045*uRes.y);
  float energy = min(1.0, px/r)*smoothstep(2.0, 6.0, depth);
  vec2 dir = vec2(1.0, 0.0);
  #else
  // a grain smaller than a pixel keeps its light, spread over the pixel; a trail spreads it along;
  // one right at the lens fades out instead of filling the view
  float r = clamp(px, 0.8, 4.5);
  float energy = min(1.0, (px*px)/(r*r))*r/(r + 0.35*len)*smoothstep(0.6, 2.5, depth);
  vec2 dir = len > 0.01 ? dd/len : vec2(1.0, 0.0);
  #endif
  vec2 centre = s0 - dir*len*0.5;
  float hl = len*0.5 + r;
  vec2 off = dir*position.x*hl + vec2(-dir.y, dir.x)*position.y*r;
  gl_Position = vec4((centre + off)/half_*c0.w, c0.z, c0.w);
  vQ = vec3(position.x*hl/r, position.y, len*0.5/r);

  // colour by part; sparkles twinkle and now and then flash
  // (there are tens of thousands: each is faint, a few flash; stacked on the same edge they still add up)
  vec3 col;
  if (role == BUILD) col = mix(DREAM_AMBER, DREAM_GLOW, h2)*0.85;
  else if (role == CRUMBLE) col = mix(DREAM_EMBER, DREAM_AMBER, h2)*0.75;
  else if (role == STREAM) col = mix(DREAM_GOLD, DREAM_CORE, h2*h2)*0.95;
  else col = mix(DREAM_GLOW, DREAM_CORE, h2)*0.9;
  #ifdef PUFF
  col = mix(DREAM_GOLD, DREAM_GLOW, h2)*0.028;
  #else
  float tw = 0.5 + 0.5*sin(uTime*(2.0 + 7.0*h1) + h2*60.0);
  col *= 0.3 + 0.7*tw*tw + 7.0*pow(tw, 40.0)*step(0.8, h1);
  #endif
  vC = fadeFog(col*a*energy, wp);
}`;

const DRAW_FRAG = /* glsl */ `
${COMMON_GLSL}
${OUT_GLSL}
uniform sampler2D tNoise;
varying vec3 vQ;
varying vec3 vC;
varying float vSeed;
void main(){
  float x = max(abs(vQ.x) - vQ.z, 0.0);
  float r2 = x*x + vQ.y*vQ.y;
  if (r2 > 1.0) discard;
  #ifdef PUFF
  float a = exp(-r2*3.0)*(1.0 - r2);
  // wisps, not discs
  vec4 nz = texture2D(tNoise, vQ.xy*0.22 + vec2(vSeed*13.0, vSeed*7.0));
  a *= smoothstep(0.25, 0.85, nz.r*0.7 + nz.g*0.5)*1.6;
  #else
  float a = exp(-r2*4.0)*0.7 + exp(-r2*22.0)*1.4;
  #endif
  gl_FragColor = worldGlow(vC*a);
}`;

export type Dreamsand = NonNullable<ReturnType<typeof createDreamsand>>;

/**
 * The swarm, or null when this tier has none or the GPU cannot render to float textures.
 * `ribbons` gives the routes to stream along.
 */
export function createDreamsand(
  renderer: WebGLRenderer,
  spec: TierSpec,
  shared: Record<string, IUniform>,
  defines: Record<string, string>,
  ribbons: Ribbons,
) {
  const n = spec.dream;
  if (n <= 0) return null;
  const ext = renderer.extensions;
  const type = ext.has('EXT_color_buffer_float') ? FloatType : ext.has('EXT_color_buffer_half_float') ? HalfFloatType : null;
  if (type === null || renderer.capabilities.maxVertexTextures < 4) return null;

  const gpu = new GPUComputationRenderer(n, n, renderer);
  gpu.setDataType(type);
  const pos0 = gpu.createTexture();
  const vel0 = gpu.createTexture();
  const velVar: Variable = gpu.addVariable('tVel', VEL_SHADER, vel0);
  const posVar: Variable = gpu.addVariable('tPos', POS_SHADER, pos0);
  gpu.setVariableDependencies(velVar, [velVar, posVar]);
  gpu.setVariableDependencies(posVar, [velVar, posVar]);
  const sim = {
    uOrigin: { value: new Vector3() },
    uShift: { value: new Vector3() },
    uSimT: { value: 0 },
    uDt: { value: 1 / 60 },
    uFirst: { value: 1 },
    tRoute: { value: ribbons.routeTex },
    uRibS: { value: ribbons.state },
    uRibN: { value: 1 },
  };
  for (const v of [velVar, posVar]) {
    Object.assign(v.material.uniforms, shared, sim);
    Object.assign(v.material.defines, defines);
  }
  const err = gpu.init();
  if (err !== null) {
    console.warn('[world] dreamsand swarm unavailable:', err);
    gpu.dispose();
    return null;
  }

  // ── the draw: one instanced quad per grain ──
  const quad = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);
  const ref = new Float32Array(n * n * 3);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x;
      ref[i * 3] = (x + 0.5) / n;
      ref[i * 3 + 1] = (y + 0.5) / n;
      ref[i * 3 + 2] = i;
    }
  const refAttr = new InstancedBufferAttribute(ref, 3);
  const draw = {
    tPos: { value: null as unknown },
    tVel: { value: null as unknown },
    uOrigin: sim.uOrigin,
    uRibS: sim.uRibS,
    uRibN: sim.uRibN,
    uStretch: { value: 0.026 },
  };
  const make = (puff: boolean, count: number) => {
    const g = new InstancedBufferGeometry();
    g.setAttribute('position', new BufferAttribute(quad, 3));
    g.setIndex([0, 1, 2, 2, 1, 3]);
    g.setAttribute('aRef', refAttr);
    g.instanceCount = count;
    const m = new Mesh(
      g,
      new ShaderMaterial({
        uniforms: { ...shared, ...draw },
        defines: { ...defines, ...(puff ? { PUFF: '' } : {}) },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        vertexShader: DRAW_VERT,
        fragmentShader: DRAW_FRAG,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = puff ? 3.5 : 5.5;
    return m;
  };
  const sparkles = make(false, n * n);
  const puffs = spec.puffs > 0 ? make(true, Math.min(spec.puffs, n * n)) : null;
  const meshes = puffs ? [puffs, sparkles] : [sparkles];

  const origin = new Vector3();
  const next = new Vector3();
  let first = true;
  function bind() {
    const p = gpu.getCurrentRenderTarget(posVar).texture;
    const v = gpu.getCurrentRenderTarget(velVar).texture;
    for (const m of meshes) {
      const u = (m.material as ShaderMaterial).uniforms;
      u.tPos.value = p;
      u.tVel.value = v;
    }
  }
  bind();

  function step(dt: number, walker: number) {
    shared.uWalker.value = walker; // (the frame sets it too; a still's prewarm needs it here)
    const s = stairPos(Math.max(0, walker));
    next.set(s[0], s[1], s[2]);
    sim.uShift.value.subVectors(next, origin);
    origin.copy(next);
    sim.uOrigin.value.copy(next);
    sim.uDt.value = Math.min(dt, 1 / 20);
    sim.uSimT.value += sim.uDt.value;
    sim.uFirst.value = first ? 1 : 0;
    sim.uRibN.value = ribbons.state.reduce((k, st) => k + (st.z > 0.002 ? 1 : 0), 0);
    first = false;
    gpu.compute();
    bind();
  }

  return {
    meshes,
    count: n * n,
    /** Compile the simulation passes in the background (against a target of their own kind). */
    async compile(r: WebGLRenderer) {
      const scene = new Scene();
      // the same attributes as the full-screen triangle GPUComputationRenderer draws with (position
      // and uv, no normals): otherwise the program compiled here is not the one it uses, and the
      // first step compiles its own, blocking the main thread for a third of a second
      const plane = new BufferGeometry();
      plane.setAttribute('position', new BufferAttribute(new Float32Array([-1, 3, 0, -1, -1, 0, 3, -1, 0]), 3));
      plane.setAttribute('uv', new BufferAttribute(new Float32Array([0, 2, 0, 0, 2, 0]), 2));
      for (const v of [velVar, posVar]) {
        const m = new Mesh(plane, v.material);
        m.frustumCulled = false;
        scene.add(m);
      }
      const prev = r.getRenderTarget();
      r.setRenderTarget(gpu.getAlternateRenderTarget(posVar));
      const job = r.compileAsync(scene, new Camera());
      r.setRenderTarget(prev);
      try {
        await job;
      } finally {
        plane.dispose();
      }
    },
    /** One step of the simulation (dt in seconds; 0 = hold still). */
    update(dt: number, walker: number) {
      if (dt > 0) step(dt, walker);
    },
    /** Let the swarm settle at the walker's place (a still image is taken from a standing start). */
    prewarm(walker: number, steps = 150) {
      // from the same start every time, so a still comes out the same
      sim.uSimT.value = 0;
      first = true;
      origin.set(0, 0, 0);
      for (let i = 0; i < steps; i++) step(1 / 30, walker);
    },
    /** Read the simulation back (development: how many grains are where, and how fast). */
    inspect() {
      const read = (v: Variable) => {
        const out = new Float32Array(n * n * 4);
        renderer.readRenderTargetPixels(gpu.getCurrentRenderTarget(v), 0, 0, n, n, out);
        return out;
      };
      const P = read(posVar);
      const V = read(velVar);
      let nan = 0;
      let far = 0;
      let fast = 0;
      let life = 0;
      for (let i = 0; i < n * n; i++) {
        const d = Math.hypot(P[i * 4], P[i * 4 + 1], P[i * 4 + 2]);
        const v = Math.hypot(V[i * 4], V[i * 4 + 1], V[i * 4 + 2]);
        if (!Number.isFinite(d) || !Number.isFinite(v)) nan++;
        if (d > 60) far++;
        if (v > 8) fast++;
        life += P[i * 4 + 3];
      }
      return { nan, far, fast, life: life / (n * n), origin: sim.uOrigin.value.toArray() };
    },
    dispose() {
      gpu.dispose();
      for (const m of meshes) {
        m.geometry.dispose();
        (m.material as ShaderMaterial).dispose();
      }
    },
  };
}
