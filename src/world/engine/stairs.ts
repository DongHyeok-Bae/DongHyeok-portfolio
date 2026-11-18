// The sand stairs.
//  - blocks: one instanced block of tamped sand per step, with worn round edges
//    and the same sand as the dunes. A step that is not built yet is only a thin
//    mist of grains holding its outline, all the way up toward the star; as the
//    walker nears, the grains fill in until it is solid. Behind the walker it sags
//    and comes apart grain by grain. Everything is a function of uWalker, so
//    scrolling back rebuilds exactly what fell.
//  - grains: points that swirl in while a step gathers and let go as it crumbles.
//  - pours: sand running off the lips, and sheets of it under a crumbling step.
//  - ribbon: loose sand drifting along the route ahead, thinning into the stars.
import {
  AdditiveBlending,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  NormalBlending,
  Points,
  ShaderMaterial,
  type IUniform,
} from 'three';
import { COMMON_GLSL, OUT_GLSL } from './glsl';
import { N_STEPS, WIN } from './layout';
import type { TierSpec } from '../config';

/** Block shape and life, shared by the block mesh and whatever sits on it. */
const BLOCK_GLSL = /* glsl */ `
// u: unit box, x and z in -0.5..0.5, y from 0 (tread) down to -1 (underside).
// Returns metres in the step's own frame (tread at y = 0) and the surface normal.
vec3 blockShape(vec3 u, float i, float k, out vec3 nrm){
  float seed = hash11(i*7.31 + 1.7);
  float T = stepThick(i);
  // gather the vertices toward the edges, so the rounding has something to bend
  vec3 e = clamp(vec3(u.x*2.0, u.y*2.0 + 1.0, u.z*2.0), -1.0, 1.0);
  e = sign(e)*(1.0 - pow(1.0 - abs(e), vec3(1.8)));
  float bottom = 0.5 - 0.5*e.y;
  float n1 = vnoise3(vec3(e.x*1.6, e.y*1.2, e.z*1.6) + seed*50.0);
  // coming apart: it thins, draws in unevenly and sinks. No tipping, no shards.
  float melt = k*sqrt(k);
  vec3 h = vec3(STEP_W*0.5*(1.0 - 0.09*bottom), T*0.5, BLOCK_D*0.5*(1.0 - 0.05*bottom));
  h.xz *= 1.0 - melt*(0.30 + 0.35*n1);
  h.y *= 1.0 - 0.7*melt;
  vec3 p = e*h;
  // worn, rounded edges
  float r = min(0.19, h.y*0.85);
  vec3 q = clamp(p, -(h - r), h - r);
  vec3 d = p - q;
  float dl = length(d);
  nrm = dl > 1e-5 ? d/dl : vec3(0.0, 1.0, 0.0);
  p = q + nrm*r;
  // the tread is trodden slightly hollow; the underside hangs in soft lumps
  float lump = vnoise(vec2(e.x*2.3 + seed*13.0, e.z*2.0 + seed*7.0));
  p.y -= max(nrm.y, 0.0)*(0.035*lump + 0.03*(1.0 - e.x*e.x))
       + max(-nrm.y, 0.0)*0.26*(lump - 0.3);
  p.xz += nrm.xz*(n1 - 0.5)*0.07;
  return vec3(p.x, p.y - T*0.5 - 1.5*k*k, p.z);
}
`;

export function createStairs(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const group = new Group();
  const rich = spec.grains >= 500;

  // ── blocks ─────────────────────────────────────────────────────────────
  const box = rich ? new BoxGeometry(1, 1, 1, 10, 4, 6) : new BoxGeometry(1, 1, 1, 6, 3, 4);
  const ig = new InstancedBufferGeometry();
  ig.index = box.index;
  ig.setAttribute('position', box.getAttribute('position'));
  const steps = new Float32Array(N_STEPS);
  for (let i = 0; i < N_STEPS; i++) steps[i] = i;
  ig.setAttribute('aStep', new InstancedBufferAttribute(steps, 1));
  ig.instanceCount = N_STEPS;

  const blocks = new Mesh(
    ig,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      side: DoubleSide,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        ${BLOCK_GLSL}
        attribute float aStep;
        varying vec3 vL;
        varying vec3 vW;
        varying vec3 vN;
        varying vec4 vS; // built, crumbled, seed, step index
        void main(){
          float i = aStep;
          float b = stepBuilt(i, uWalker);
          float k = stepCrumbled(i, uWalker);
          vec3 u = vec3(position.x, position.y - 0.5, position.z);
          vec3 n;
          vec3 l = blockShape(u, i, k, n);
          vL = vec3(u.x*STEP_W, u.y*stepThick(i), u.z*BLOCK_D);
          vec3 wp = stepToWorld(i, l);
          vW = wp;
          vN = stepDirToWorld(i, n);
          vS = vec4(b, k, hash11(i*7.31 + 1.7), i);
          if (k >= 0.99) wp = vec3(0.0, -1e5, 0.0); // gone
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec3 vL;
        varying vec3 vW;
        varying vec3 vN;
        varying vec4 vS;
        void main(){
          float b = vS.x, k = vS.y, seed = vS.z, idx = vS.w;
          vec3 toCam = uCam - vW;
          float dist = length(toCam);
          vec3 V = toCam/dist;

          // How much of the step is there. Unbuilt: a drifting mist of grains that
          // keeps its outline. Built: all of it. Crumbling: thinning out again.
          float mist = 0.13*(0.3 + 1.4*vnoise3(vW*0.45 + vec3(uTime*0.22, uTime*0.05, -uTime*0.1)));
          mist *= 1.0 - smoothstep(N_STEPS - 5.0, N_STEPS - 0.5, idx);
          float there = mix(mist, 1.0, smoothstep(0.10, 0.92, b))*(1.0 - smoothstep(0.10, 0.97, k));
          float fresh = 0.0;
          if (there < 0.995) {
            // grains about a pixel and a half across, whatever the distance
            float cell = 0.011*exp2(floor(log2(max(1.7*dist/uProj/0.011, 1.0))));
            float g = hash31(floor(vL/cell) + seed*17.0);
            if (g > there) discard;
            fresh = smoothstep(there - 0.25, there, g);
          }

          vec3 N = normalize(vN)*(gl_FrontFacing ? 1.0 : -1.0);
          float top = smoothstep(0.35, 0.8, vN.y);
          float nearF = 1.0 - smoothstep(8.0, 34.0, dist);
          #ifdef LITE
          float g1 = vnoise3(vW*57.0);
          vec3 gn = vec3(g1, fract(g1*7.3), fract(g1*13.7)) - 0.5;
          vec3 lumps = vec3(0.0);
          #else
          vec3 gn = vec3(vnoise3(vW*57.0), vnoise3(vW*57.0 + 9.0), vnoise3(vW*57.0 + 5.0)) - 0.5;
          vec3 lumps = vec3(vnoise3(vL*4.2 + seed*3.0), vnoise3(vL*4.2 + 21.0), vnoise3(vL*4.2 + 47.0)) - 0.5;
          #endif
          // the tread carries the same wind ripples as the dunes
          float rip = cos(dot(vW.xz, vec2(0.87, 0.49))*24.0 + vnoise(vW.xz*0.9)*7.0)*0.06*top*nearF*smoothstep(0.3, 0.7, vnoise(vW.xz*0.6 + 3.0));
          N = normalize(N + gn*0.26*nearF + lumps*0.13 + vec3(0.87, 0.0, 0.49)*rip);

          // the same sand as the dunes, laid down in tamped layers
          float layers = smoothstep(0.5, 0.95, vnoise(vec2((vL.x + vL.z)*0.35 + seed*9.0, vL.y*13.0)));
          float tone = 0.97 + 0.10*(vnoise3(vL*3.0 + seed*9.0) - 0.5) + 0.05*(vnoise3(vW*41.0) - 0.5) - 0.05*layers*(1.0 - top);
          // sand running down the faces
          float along = mix(vL.x, vL.z, step(0.5, abs(vN.x)));
          float run = vnoise(vec2(along*7.5 + seed*31.0, vL.y*1.7 + uTime*1.15));
          run = smoothstep(0.58, 0.78, run)*smoothstep(0.38, 0.66, vnoise(vec2(along*1.2 + seed*5.0, uTime*0.11 + seed*3.0)))*(1.0 - top);
          vec3 albedo = SAND*tone*(1.0 + 0.32*run + 0.45*fresh);

          float hz = BLOCK_D*0.5;
          float ao = mix(1.0, mix(0.55, 1.0, smoothstep(-hz, -hz*0.2, vL.z)), top);           // under the next riser
          ao *= mix(mix(0.5, 1.0, smoothstep(1.2, 0.0, -vL.y)), 1.0, top);                     // down the sides
          float ndl = dot(N, MOON_DIR);
          float diff = max((ndl + 0.08)/1.08, 0.0);
          vec3 bounce = vec3(0.060, 0.054, 0.045)*(0.75 - 0.45*N.y)*smoothstep(1.3, 0.0, -vL.y); // the moonlit tread below
          // moonlight on the stairs is a touch fuller and warmer than on the dunes: this is the thing that was built
          vec3 key = vec3(0.56, 0.535, 0.52);
          vec3 col = albedo*(key*diff + SKY_AMB*(0.7 + 0.5*N.y)*1.4 + bounce)*ao;
          float rim = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 3.0);
          col += albedo*key*rim*0.30*max(ndl + 0.45, 0.0);

          // the river lights the stairs from underneath
          float glow = riverGlow(vW);
          vec3 Lr = riverLightDir(vW);
          col += mix(albedo, vec3(0.7), 0.5)*vec3(0.22, 0.74, 0.95)*glow*max(dot(N, Lr)*0.85 + 0.15, 0.0)*0.6;

          col += vec3(0.80, 0.88, 1.0)*sparkle(vW.xz + vW.y*3.0, N, V, MOON_DIR, dist, 44.0)*0.9*(0.3 + 0.7*diff);
          if (!gl_FrontFacing) col *= 0.8;
          // not yet a step: loose grains in the air, lit from every side
          float solid = smoothstep(0.25, 0.9, there);
          col = mix(SAND*(MOON_COL*1.5 + SKY_AMB*2.0 + vec3(0.22, 0.74, 0.95)*glow*0.4), col, solid);

          col = applyFog(col, vW);
          gl_FragColor = worldOut(col, 1.0);
        }`,
    }),
  );
  blocks.frustumCulled = false;
  group.add(blocks);

  // ── grains ─────────────────────────────────────────────────────────────
  const per = spec.grains;
  const n = per * WIN;
  const home = new Float32Array(n * 3); // unit block coords: x -.5.., y 0..-1 (down), z -.5..
  const rnd = new Float32Array(n * 4);
  for (let s = 0; s < WIN; s++) {
    for (let j = 0; j < per; j++) {
      const o = s * per + j;
      let x = Math.random() - 0.5;
      let y = -Math.random();
      let z = Math.random() - 0.5;
      const face = Math.random();
      if (face < 0.5) y = 0;
      else if (face < 0.7) z = 0.5;
      else if (face < 0.9) x = Math.random() < 0.5 ? -0.5 : 0.5;
      else y = -1;
      home[o * 3] = x;
      home[o * 3 + 1] = y;
      home[o * 3 + 2] = z;
      rnd[o * 4] = Math.random();
      rnd[o * 4 + 1] = Math.random();
      rnd[o * 4 + 2] = Math.random();
      rnd[o * 4 + 3] = s;
    }
  }
  const gg = new BufferGeometry();
  gg.setAttribute('position', new BufferAttribute(home, 3));
  gg.setAttribute('aRnd', new BufferAttribute(rnd, 4));
  const grains = new Points(
    gg,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        ${BLOCK_GLSL}
        attribute vec4 aRnd;
        varying vec4 vC;
        void main(){
          float lo = uWalker - WIN_BACK;
          float i = aRnd.w + WIN*ceil((lo - aRnd.w)/WIN);
          float b = stepBuilt(i, uWalker);
          float k = stepCrumbled(i, uWalker);
          vec3 nrm;
          vec3 homeW = stepToWorld(i, blockShape(position, i, k, nrm));
          vec3 outward = stepDirToWorld(i, normalize(vec3(nrm.x + position.x*0.6, 0.0, nrm.z + position.z*0.6) + 1e-4));
          vec3 wind = vec3(WIND.x, 0.0, WIND.y);

          // gathering: sand is drawn in from upwind and below, each grain in its own time
          float bg = clamp(b*1.8 - 0.8*aRnd.x, 0.0, 1.0);
          float ease = bg*bg*(3.0 - 2.0*bg);
          float far_ = 1.0 - ease;
          float ang = aRnd.y*6.283 + uTime*(0.5 + 0.7*aRnd.x) + i*0.7;
          vec3 pa = homeW - wind*far_*(1.5 + 4.5*aRnd.y) + vec3(0.0, -far_*far_*(1.0 + 3.5*aRnd.x), 0.0)
                  + vec3(cos(ang), sin(ang*0.7)*0.6, sin(ang))*far_*(0.4 + 1.3*aRnd.z);
          float aa = smoothstep(0.0, 0.25, b)*(0.25 + 0.75*ease)*(1.0 - smoothstep(0.88, 1.0, b));

          // letting go: each grain leaves in its turn, then keeps falling
          float go = step(0.97, b)*smoothstep(0.0, 0.06, k*1.3 - aRnd.z);
          float T = 1.1 + aRnd.y*0.6;
          float tau = fract(uTime/T + aRnd.x*7.0 + aRnd.y);
          float t = tau*T;
          vec3 pf = homeW + outward*(0.10 + 0.35*aRnd.x)*t
                  + wind*t*t*(0.15 + 0.3*aRnd.y)
                  + vec3((aRnd.x - 0.5)*0.3*t, -0.3*t - 3.3*t*t, (aRnd.y - 0.5)*0.3*t);
          float af = smoothstep(0.0, 0.05, tau)*(1.0 - smoothstep(0.35, 0.95, tau))*(1.0 - smoothstep(0.85, 1.0, k));

          vec3 wp = mix(pa, pf, go);
          float alpha = mix(aa, af, go);
          alpha *= step(0.0, i)*step(i, N_STEPS - 0.5);
          alpha *= 1.0 - smoothstep(lo + WIN - 3.0, lo + WIN - 0.5, i);  // the far end of the window

          vec4 mv = viewMatrix * vec4(wp, 1.0);
          float size = (0.022 + 0.030*aRnd.z)*uProj/max(-mv.z, 0.1);
          alpha *= clamp(size*0.8, 0.25, 1.0);
          gl_PointSize = clamp(size, 1.0, 5.0);

          vec3 col = SAND*(MOON_COL*(1.0 + 0.9*aRnd.y) + SKY_AMB*2.0) + SAND*vec3(0.25, 0.75, 0.95)*riverGlow(wp)*0.3;
          col = applyFog(col, wp);
          vC = vec4(col, alpha*0.85);
          if (alpha < 0.01) mv.z = 1e5;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec4 vC;
        void main(){
          float a = smoothstep(0.5, 0.25, length(gl_PointCoord - 0.5))*vC.a;
          if (a < 0.02) discard;
          gl_FragColor = worldOut(vC.rgb, a);
        }`,
    }),
  );
  grains.renderOrder = 5;
  grains.frustumCulled = false;
  group.add(grains);

  // ── pours: sand running off the lips, and sheets of it under a crumbling step ──
  const thin = rich ? 6 : spec.grains >= 250 ? 5 : 3;
  const wide = rich ? 5 : spec.grains >= 250 ? 4 : 2;
  const perStep = thin + wide;
  const pn = perStep * WIN;
  const lipA = new Float32Array(pn * 3);
  const pr = new Float32Array(pn * 4);
  for (let sl = 0; sl < WIN; sl++) {
    for (let j = 0; j < perStep; j++) {
      const o = sl * perStep + j;
      const isWide = j >= thin;
      const t = Math.random();
      let x: number;
      let z: number;
      if (isWide) {
        // sheets hang under the body of the block, spread across it
        x = ((j - thin + 0.5) / wide - 0.5) * 0.8 + (Math.random() - 0.5) * 0.1;
        z = (Math.random() - 0.5) * 0.7;
      } else if (t < 0.5) {
        x = Math.random() - 0.5;
        z = 0.5;
      } else {
        x = t < 0.75 ? -0.5 : 0.5;
        z = Math.random() - 0.5;
      }
      lipA[o * 3] = x;
      lipA[o * 3 + 1] = isWide ? -1 : 0;
      lipA[o * 3 + 2] = z;
      pr[o * 4] = Math.random();
      pr[o * 4 + 1] = Math.random();
      pr[o * 4 + 2] = Math.random();
      pr[o * 4 + 3] = sl + (isWide ? 0.5 : 0);
    }
  }
  const quad = new Float32Array([-0.5, 0, 0, 0.5, 0, 0, -0.5, 1, 0, 0.5, 1, 0]);
  const pg = new InstancedBufferGeometry();
  pg.setAttribute('position', new BufferAttribute(quad, 3));
  pg.setIndex([0, 1, 2, 2, 1, 3]);
  pg.setAttribute('aLip', new InstancedBufferAttribute(lipA, 3));
  pg.setAttribute('aRnd', new InstancedBufferAttribute(pr, 4));
  pg.instanceCount = pn;
  const pours = new Mesh(
    pg,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        ${BLOCK_GLSL}
        attribute vec3 aLip;
        attribute vec4 aRnd;
        varying vec2 vUv;
        varying vec4 vP; // strength, length, seed, wide
        varying vec3 vCol;
        void main(){
          float slot = floor(aRnd.w);
          float wide = step(0.25, fract(aRnd.w));
          float lo = uWalker - WIN_BACK;
          float i = slot + WIN*ceil((lo - slot)/WIN);
          float b = stepBuilt(i, uWalker);
          float k = stepCrumbled(i, uWalker);
          vec3 nrm;
          vec3 top = stepToWorld(i, blockShape(aLip, i, k, nrm));

          // a lip runs for a while, then rests; a crumbling step pours everywhere
          float lipOn = smoothstep(0.54, 0.70, vnoise(vec2(aRnd.x*37.0 + i*5.3, uTime*0.16)));
          float crumbling = smoothstep(0.02, 0.28, k)*(1.0 - smoothstep(0.88, 1.0, k));
          float strength = step(0.97, b)*mix(max(lipOn*0.8, crumbling), crumbling, wide);
          strength *= step(0.0, i)*step(i, N_STEPS - 0.5);

          float len = mix(1.6 + 2.6*aRnd.y, 3.6 + 3.6*aRnd.y, wide)*(1.0 + 0.6*crumbling);
          float w = mix(0.05 + 0.09*aRnd.z, 0.8 + 0.9*aRnd.z, wide);
          float v = position.y;
          vec3 toCam = uCam - top;
          vec3 right = normalize(vec3(toCam.z, 0.0, -toCam.x));
          vec3 outward = stepDirToWorld(i, normalize(vec3(aLip.x, 0.0, max(aLip.z, 0.0)) + 1e-4));
          vec3 wp = top
                  + right*position.x*w*(1.0 + v*mix(2.2, 0.7, wide))
                  + vec3(0.0, -v*len, 0.0)
                  + outward*v*0.22*(1.0 - wide)
                  + vec3(WIND.x, 0.0, WIND.y)*v*v*(0.12 + 0.22*aRnd.y)*len*0.3;
          vUv = vec2(position.x + 0.5, v);
          vP = vec4(strength, len, aRnd.x*40.0, wide);
          vCol = SAND*(MOON_COL*1.25 + SKY_AMB*1.5) + SAND*vec3(0.25, 0.75, 0.95)*riverGlow(wp)*0.4;
          vCol = applyFog(vCol, wp);
          if (strength < 0.01) wp = vec3(0.0, -1e5, 0.0);
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec2 vUv;
        varying vec4 vP;
        varying vec3 vCol;
        void main(){
          float strength = vP.x, len = vP.y, seed = vP.z, wide = vP.w;
          float u = vUv.x, v = clamp(vUv.y, 0.0, 1.0);
          // falling sand speeds up, so the pattern is drawn out further down
          float fall = sqrt(v)*len*1.5 - uTime*(2.6 + 0.8*wide);
          float threads = vnoise(vec2(u*mix(3.0, 16.0, wide) + seed, fall*0.55));
          threads = smoothstep(0.40, 0.85, threads + 0.3*vnoise(vec2(u*mix(7.0, 44.0, wide) + seed*2.0, fall*1.9)));
          float gaps = 0.55 + 0.45*vnoise(vec2(seed, fall*0.25));
          float across = 1.0 - pow(clamp(abs(u*2.0 - 1.0), 0.0, 1.0), mix(2.0, 3.0, wide));
          float fade = smoothstep(0.0, 0.03, v)*pow(1.0 - v, mix(2.2, 1.7, wide));
          float a = threads*gaps*across*fade*strength*mix(0.8, 0.62, wide);
          if (a < 0.01) discard;
          gl_FragColor = worldOut(vCol*(0.8 + 0.5*threads), a);
        }`,
    }),
  );
  pours.renderOrder = 5;
  pours.frustumCulled = false;
  group.add(pours);

  // ── ribbon of loose sand along the route ahead ─────────────────────────
  const rn = spec.ribbon;
  const TAIL = 46;
  const rseed = new Float32Array(rn * 3);
  const rr = new Float32Array(rn * 3);
  for (let i = 0; i < rn; i++) {
    rseed[i * 3] = Math.random() * (N_STEPS + TAIL);
    rseed[i * 3 + 1] = 0;
    rseed[i * 3 + 2] = 0;
    rr[i * 3] = Math.random();
    rr[i * 3 + 1] = Math.random();
    rr[i * 3 + 2] = Math.random();
  }
  const rg = new BufferGeometry();
  rg.setAttribute('position', new BufferAttribute(rseed, 3));
  rg.setAttribute('aRnd', new BufferAttribute(rr, 3));
  const ribbon = new Points(
    rg,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        attribute vec3 aRnd;
        varying vec4 vC;
        #define LEN ${(N_STEPS + TAIL).toFixed(1)}
        void main(){
          float s = mod(position.x + uTime*(0.5 + 1.1*aRnd.x)*(1.0 + 2.0*uRush), LEN);
          vec3 c = stairPos(s);
          float ang = aRnd.y*6.283 + uTime*0.25*(aRnd.x - 0.5) + s*0.16;
          float rad = 0.2 + 1.9*aRnd.z*aRnd.z;
          vec3 wp = c + vec3(cos(ang)*rad*1.3, -0.3 + sin(ang)*rad*0.5, sin(ang*1.7)*0.6);
          float ahead = smoothstep(uWalker + LEAD - 1.0, uWalker + LEAD + SPAN, s);
          float tail = 1.0 - smoothstep(N_STEPS - 6.0, LEN, s);
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          float size = (0.04 + 0.06*aRnd.z)*uProj/max(-mv.z, 0.1);
          float tw = 0.6 + 0.4*sin(uTime*(1.0 + 2.0*aRnd.y) + aRnd.x*40.0);
          float alpha = ahead*tail*tw*clamp(size, 0.45, 1.0)*0.6;
          // sand below, starlight toward the far end
          vec3 sand = SAND*(MOON_COL*2.6 + RIVER_COL*riverGlow(wp)*0.6);
          vec3 col = mix(sand, vec3(0.62, 0.72, 1.0)*0.75, smoothstep(N_STEPS*0.45, LEN, s));
          vC = vec4(col*alpha, 1.0);
          gl_PointSize = clamp(size, 1.3, 5.0);
          if (alpha < 0.004) mv.z = 1e5;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec4 vC;
        void main(){
          float r = length(gl_PointCoord - 0.5)*2.0;
          gl_FragColor = worldOut(vC.rgb*smoothstep(1.0, 0.3, r), 1.0);
        }`,
    }),
  );
  ribbon.renderOrder = 4;
  ribbon.frustumCulled = false;
  if (rn > 0) group.add(ribbon);

  return { group };
}
