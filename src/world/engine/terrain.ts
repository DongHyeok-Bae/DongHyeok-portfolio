// Moonlit dunes, drawn from the baked heightfield (heightfield.ts).
//
// Geometry: a clipmap. Seven square grids of the same number of cells follow the camera, each
// with cells twice the size of the one inside it (finest 0.4 m on the high tier, the last one
// reaching past 1.2 km). Each grid moves in steps of two of its own cells, so its vertices stay
// on a fixed lattice and the dunes never "swim". In the outer band of a grid, every other vertex
// slides onto the next coarser lattice (geomorphing), so at its edge a grid has exactly the shape
// of the one outside it: no cracks, no popping. A grid has a hole a little smaller than the grid
// inside it; the overlap left over is cut per pixel (discard), on the exact edge of the finer grid.
//
// Shading, all per pixel: normal, moon shadow, crest and hollow from the heightfield; wind
// ripples from the baked ripple map (shallow ripples across the wind on flat sand, steep ones
// along the contour on slopes, none on the slip faces); Journey's diffuse contrast between lit
// gold sand and an indigo shadow; a near-only rim and a broad soft highlight; HDR glitter, silver
// under the moon and gold by the dreamsand; a faint gold light along the dune crests.
import {
  BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  type IUniform,
} from 'three';
import { COMMON_GLSL, DREAM_LIGHT_GLSL, OUT_GLSL, SAND_GLSL } from './glsl';
import { HEIGHTFIELD_FRAG_GLSL, HEIGHTFIELD_GLSL } from './heightfield';
import type { TierSpec } from '../config';

/** Grids in the clipmap (each twice the size of the last). */
const LEVELS = 7;

/** A grid of n × n cells centred on 0, optionally with a square hole of half-size `hole` cells. */
function grid(n: number, hole: number, levels: number[]) {
  const v = n + 1;
  const pos = new Float32Array(v * v * 3);
  for (let j = 0; j < v; j++)
    for (let i = 0; i < v; i++) {
      const o = (j * v + i) * 3;
      pos[o] = i - n / 2;
      pos[o + 2] = j - n / 2;
    }
  const idx: number[] = [];
  const h0 = n / 2 - hole;
  const h1 = n / 2 + hole;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      if (hole > 0 && i >= h0 && i < h1 && j >= h0 && j < h1) continue;
      const a = j * v + i;
      const b = a + 1;
      const c = a + v;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.setAttribute('aLevel', new InstancedBufferAttribute(new Float32Array(levels), 1));
  g.instanceCount = levels.length;
  return g;
}

export function createTerrain(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const n = spec.clipCells;
  // the hole of a grid must stay inside the finer grid wherever both have snapped to
  const hole = Math.floor((n / 2 - 3) / 2);
  const mat = new ShaderMaterial({
    uniforms: { ...shared, uCell: { value: spec.clipCell } },
    defines: {
      ...defines,
      CELLS: n.toFixed(1),
      ...(spec.glitter >= 2 ? { GLITTER2: '' } : {}),
      ...(spec.twinkle ? { TWINKLE: '' } : {}),
    },
    vertexShader: /* glsl */ `
      ${COMMON_GLSL}
      ${HEIGHTFIELD_GLSL}
      uniform float uCell;
      attribute float aLevel;
      varying vec3 vW;
      varying float vLevel;
      void main(){
        float s = uCell*exp2(aLevel);
        vec2 c = floor(uCam.xz/(2.0*s) + 0.5)*2.0*s;   // moves in steps of two cells
        vec2 g = position.xz;
        vec2 xz = c + g*s;
        // outer band: odd vertices slide onto the next coarser lattice (fully at the edge)
        float H = 0.5*CELLS*s;
        vec2 d = abs(xz - uCam.xz);
        float a = smoothstep(H*0.7, H - 3.5*s, max(d.x, d.y));
        xz -= mod(g, 2.0)*s*a;
        vW = vec3(xz.x, hfHeight(xz), xz.y);
        vLevel = aLevel;
        gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${COMMON_GLSL}
      ${OUT_GLSL}
      ${HEIGHTFIELD_GLSL}
      ${HEIGHTFIELD_FRAG_GLSL}
      ${SAND_GLSL}
      ${DREAM_LIGHT_GLSL}
      uniform float uCell;
      varying vec3 vW;
      varying float vLevel;

      // tiles of the ripple map, in metres: fine ripples (λ ≈ 12 cm), broad ones (λ ≈ 0.8 m), on slopes (λ ≈ 0.6 m)
      #define RIP_FINE (1.0/2.9)
      #define RIP_COARSE (1.0/19.0)
      #define RIP_STEEP (1.0/9.0)
      // glitter: grains about 1.4 cm (near) and 6 cm (far layer)
      #define GLIT_FINE (1.0/3.6)
      #define GLIT_COARSE (1.0/15.0)

      mat2 frame(vec2 a){ return mat2(a.x, -a.y, a.y, a.x); }  // rows: a, a turned 90°

      void main(){
        // inside the finer grid, the finer grid draws
        if (vLevel > 0.5) {
          float sf = uCell*exp2(vLevel - 1.0);
          vec2 cf = floor(uCam.xz/(2.0*sf) + 0.5)*2.0*sf;
          vec2 q = abs(vW.xz - cf);
          if (max(q.x, q.y) < 0.5*CELLS*sf) discard;
        }
        vec2 p = vW.xz;
        vec2 dpx = dFdx(p), dpy = dFdy(p);
        vec3 toCam = uCam - vW;
        float dist = length(toCam);
        vec3 V = toCam/dist;

        vec4 hf, aux;
        hfSample(p, hf, aux);
        vec2 grad = hf.yz;
        float slope = length(grad);
        vec3 Ng = normalize(vec3(-grad.x, 1.0, -grad.y));
        float vis = smoothstep(0.0, 1.0, aux.r);
        float crest = aux.g, hollow = aux.b;

        // ── wind ripples ── (beyond a few hundred metres the mips are flat: skip the look-ups)
        vec3 N = Ng;
        if (dist < 420.0) {
          mat2 Mw = frame(WIND);
          vec2 sF = textureGrad(tRipple, Mw*p*RIP_FINE, Mw*dpx*RIP_FINE, Mw*dpy*RIP_FINE).rg*2.0 - 1.0;
          mat2 Mc = frame(normalize(WIND + vec2(0.0, 0.17)));
          vec2 sC = textureGrad(tRipple, Mc*p*RIP_COARSE + 0.31, Mc*dpx*RIP_COARSE, Mc*dpy*RIP_COARSE).rg*2.0 - 1.0;
          vec2 shallow = (sF*0.4)*Mw + (sC*0.13)*Mc;
          // on slopes: larger, more regular ripples (a fixed frame: turning it with the slope would
          // draw rings in every hollow)
          mat2 Ms = frame(normalize(WIND + vec2(0.0, -0.3)));
          vec2 sS = textureGrad(tRipple, Ms*p*RIP_STEEP + 0.57, Ms*dpx*RIP_STEEP, Ms*dpy*RIP_STEEP).ba*2.0 - 1.0;
          float steep = smoothstep(0.12, 0.4, slope);
          float lee = smoothstep(0.55, 0.95, slope);     // slip faces: smooth avalanche faces
          vec2 tilt = mix(shallow, (sS*0.24)*Ms, steep)*(1.0 - 0.85*lee)*(1.0 - smoothstep(300.0, 420.0, dist));
          tilt *= 1.0 - 0.7*(1.0 - smoothstep(-0.2, 0.35, vW.y));   // the flow keeps its bed smooth
          N = normalize(Ng + vec3(tilt.x, 0.0, tilt.y));
        }

        // ── glitter (looked up here: its alpha is also the grain tone) ──
        vec2 gu = p*GLIT_FINE, gx = dpx*(0.5*GLIT_FINE), gy = dpy*(0.5*GLIT_FINE);
        vec4 gt = textureGrad(tGlitter, gu, gx, gy);

        // ── colour of the sand: paler on crests, darker in hollows, never one flat tone ──
        float tone = 0.84 + 0.3*hf.w + 0.08*crest - 0.14*hollow + 0.06*(gt.a - 0.5);
        vec3 albedo = SAND*tone;
        // the channel floor under the gold flow: smoother, paler sand (no ripples, see below)
        float bedK = 1.0 - smoothstep(-0.2, 0.35, vW.y);

        // ── moonlight ──
        float lit = sandDiffuse(N, MOON_DIR)*vis;
        vec3 shade = SAND_SHADOW*(0.6 + 0.4*tone)*(0.65 + 0.35*Ng.y) + albedo*SKY_AMB*0.22*(0.5 + 0.5*N.y);
        vec3 col = sandTone(shade, albedo*MOON_COL*SAND_KEY*sandForm(N, MOON_DIR), lit);
        float facing = smoothstep(-0.15, 0.35, dot(Ng, MOON_DIR));
        col += sandSheen(N, V, MOON_DIR, dist, 0.22, 0.45)*vis*facing*MOON_COL*SAND_KEY*mix(albedo, vec3(1.0), 0.15);
        // crests of the dunes hold a thread of gold
        col += DREAM_GOLD*crest*crest*(0.012 + 0.03*vis)*(1.0 - smoothstep(150.0, 700.0, dist));

        // ── the gold flow: its channel lies in its own shadow (the flow's light is what shows
        //    there, see river.ts), and it lights its banks ──
        col = mix(col, SAND_SHADOW*0.9 + albedo*SKY_AMB*0.15, bedK*0.82);
        float shore = max(abs(riverD(p)) - riverW(p.x), 0.0);
        vec3 Lr = riverLightDir(vW);
        float spill = 0.55*exp(-shore/6.0)/(1.0 + vW.y*vW.y/85.0)*(0.86 + 0.14*sin(uFlow*1.1 - p.x*0.21))*uFx.y*(1.0 - 0.65*bedK);
        col += albedo*FLOW_COL*spill*max(dot(N, Lr)*0.6 + 0.4, 0.0);
        col += albedo*FLOW_COL*bedK*0.05*uFx.y;

        // ── the moving gold lights (the heads of the light ribbons) ──
        col += albedo*dreamLight(vW, N);

        // ── glints: silver under the moon, gold where the dreamsand lights the sand ──
        // (only where something can flash: lit or by the flow, and not too far away)
        float moonGlints = vis*facing;
        vec4 dk = dreamKey(vW);
        if (dist < 260.0 && (moonGlints > 0.01 || spill > 0.01 || dk.w > 0.02)) {
          float near1 = 1.0 - smoothstep(16.0, 34.0, dist);
          float power = mix(700.0, 260.0, smoothstep(4.0, 40.0, dist));
          vec4 f1 = facet(gt, gu, gx, gy, V, 1.0);
          float gm = glint(f1, N, V, MOON_DIR, power)*near1;
          #ifdef GLITTER2
          vec2 cu = p*GLIT_COARSE + 0.43, cx = dpx*(0.5*GLIT_COARSE), cy = dpy*(0.5*GLIT_COARSE);
          vec4 f2 = facet(textureGrad(tGlitter, cu, cx, cy), cu, cx, cy, V, 0.35);
          gm += glint(f2, N, V, MOON_DIR, 320.0)*0.7*smoothstep(8.0, 18.0, dist)*(1.0 - smoothstep(110.0, 260.0, dist));
          #endif
          float gold = clamp(spill*2.0 + exp(-length(p - vec2(0.0, clamp(p.y, -float(N_STEPS), 0.0)))/9.0)*0.6, 0.0, 1.0);
          col += mix(GLINT_MOON, DREAM_AMBER*0.8, gold)*min(gm*GLINT_HDR, 40.0)*moonGlints;
          col += DREAM_AMBER*min(glint(f1, N, V, Lr, 300.0)*step(0.4, gt.a)*near1, 1.0)*spill*GLINT_HDR*0.6;
          // grains flash gold as a ribbon head passes
          col += DREAM_AMBER*min(glint(f1, N, V, dk.xyz, 320.0)*near1, 1.0)*min(dk.w, 1.0)*GLINT_HDR*0.5;
        }

        col = applyFog(col, vW);
        gl_FragColor = worldOut(col, 1.0);
      }`,
  });
  const group = new Group();
  const core = new Mesh(grid(n, 0, [0]), mat);
  const rings = new Mesh(
    grid(
      n,
      hole,
      Array.from({ length: LEVELS - 1 }, (_, i) => i + 1),
    ),
    mat,
  );
  for (const m of [core, rings]) {
    m.frustumCulled = false;
    group.add(m);
  }
  return { mesh: group };
}
