// Airborne dust near the eye (depth and parallax), golden haze along the stairs, and the child on
// the first step.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Group,
  LinearFilter,
  Mesh,
  NormalBlending,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  type IUniform,
} from 'three';
import { COMMON_GLSL, OUT_GLSL } from './glsl';
import { CHILD_POS, MOON_DIR, N_STEPS, STEP_W, stairPos, terrainH } from './layout';
import type { TierSpec } from '../config';
import { childGrains, childPoses } from '../../art/child';

/**
 * Dust in the air round the eye: parallax while you read, and when the camera flies (scrolling),
 * each mote is drawn as a streak along its path across the screen (uCamVel), like flying through
 * falling sand. Quads, four corners a mote; one draw.
 */
export function createMotes(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const n = spec.motes;
  const pos = new Float32Array(n * 4 * 3);
  const rnd = new Float32Array(n * 4 * 3);
  const corner = new Float32Array(n * 4 * 2);
  const index = new Uint32Array(n * 6);
  const C = [-1, -1, 1, -1, -1, 1, 1, 1];
  for (let i = 0; i < n; i++) {
    const p = [Math.random(), Math.random(), Math.random()];
    const r = [Math.random(), Math.random(), Math.random()];
    for (let k = 0; k < 4; k++) {
      pos.set(p, (i * 4 + k) * 3);
      rnd.set(r, (i * 4 + k) * 3);
      corner.set([C[k * 2], C[k * 2 + 1]], (i * 4 + k) * 2);
    }
    index.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aRnd', new BufferAttribute(rnd, 3));
  g.setAttribute('aCorner', new BufferAttribute(corner, 2));
  g.setIndex(new BufferAttribute(index, 1));
  const mesh = new Mesh(
    g,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        attribute vec3 aRnd;
        attribute vec2 aCorner;
        varying vec4 vC;
        varying vec3 vQ;   // x along, y across (in radii), z half the streak (radii)
        const vec3 BOX = vec3(46.0, 16.0, 46.0);
        void main(){
          vC = vec4(0.0);
          vQ = vec3(0.0);
          vec3 drift = vec3(WIND.x, -0.06, WIND.y)*uTime*(1.2 + 2.2*aRnd.x)*(1.0 + 1.5*uRush);
          drift.y += sin(uTime*0.4 + aRnd.y*30.0)*0.4;
          vec3 wp = mod(position*BOX + drift - uCam + BOX*0.5, BOX) - BOX*0.5 + uCam;
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          float d = -mv.z;
          float size = (0.03 + 0.05*aRnd.z)*uProj/max(d, 0.1);
          float fade = smoothstep(0.6, 2.5, d)*(1.0 - smoothstep(14.0, 23.0, length(wp - uCam)));
          float tw = 0.5 + 0.5*sin(uTime*(2.0 + 5.0*aRnd.y) + aRnd.x*60.0);
          float alpha = fade*clamp(size, 0.2, 1.0)*(0.16 + 0.5*tw*tw)*smoothstep(-0.2, 0.6, wp.y);
          if (alpha < 0.004 || d < 0.3) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          vec3 col = SAND*(MOON_COL*0.55 + FLOW_COL*riverGlow(wp)*1.3*uFx.y);
          // where the mote was on screen a moment ago, seen from where the camera was
          vec4 c0 = projectionMatrix*mv;
          vec2 half_ = 0.5*uRes;
          vec2 s0 = c0.xy/c0.w*half_;
          vec4 c1 = projectionMatrix*viewMatrix*vec4(wp + uCamVel*0.035, 1.0);
          vec2 s1 = c1.w > 0.05 ? c1.xy/c1.w*half_ : s0;
          vec2 dd = s0 - s1;
          float len = min(length(dd), 50.0*clamp(uRes.y/820.0, 0.75, 1.6));
          float r = clamp(size*0.5, 0.5, 4.5);
          vec2 dir = len > 0.01 ? dd/length(dd) : vec2(1.0, 0.0);
          vec2 centre = s0 - dir*len*0.5;
          float hl = len*0.5 + r;
          vec2 off = dir*aCorner.x*hl + vec2(-dir.y, dir.x)*aCorner.y*r;
          gl_Position = vec4((centre + off)/half_*c0.w, c0.z, c0.w);
          vQ = vec3(aCorner.x*hl/r, aCorner.y, len*0.5/r);
          // a streak keeps the mote's light, spread along it (a little brighter: it reads as speed)
          vC = vec4(col*alpha*(r + 0.6*len*0.25)/(r + 0.6*len), 1.0);
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec4 vC;
        varying vec3 vQ;
        void main(){
          float x = max(abs(vQ.x) - vQ.z, 0.0);
          float r = sqrt(x*x + vQ.y*vQ.y);
          if (r > 1.0) discard;
          // brightest at the head, fading toward the tail
          float along = vQ.z > 0.0 ? clamp(0.5 + 0.5*vQ.x/(vQ.z + 1.0), 0.0, 1.0) : 1.0;
          gl_FragColor = worldGlow(vC.rgb*smoothstep(1.0, 0.2, r)*mix(0.25, 1.0, along*along));
        }`,
    }),
  );
  mesh.renderOrder = 6;
  mesh.frustumCulled = false;
  return { points: mesh };
}

/**
 * Golden haze along the stairs: thin curtains of dreamsand light standing beside the steps, wisps
 * rising through them. Only around the walker (a few steps behind to some way ahead), never in the
 * eye. Strength: uFx.z (config.ts SCENE_FX haze).
 */
export function createHaze(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  // (a second, outer curtain only on the west: the camera rides on the east side)
  const sides = spec.haze >= 2 ? [-1, 1, -1.9] : [-1, 1];
  const S0 = -6;
  const S1 = N_STEPS + 2;
  const per = S1 - S0 + 1;
  const pos = new Float32Array(sides.length * per * 2 * 3);
  const uv = new Float32Array(sides.length * per * 2 * 2);
  const idx: number[] = [];
  let v = 0;
  for (const side of sides) {
    const start = v;
    const off = Math.abs(side) > 1.5 ? 3.4 : 1.1;
    for (let s = S0; s <= S1; s++) {
      const c = stairPos(Math.max(s, 0));
      const x = c[0] + Math.sign(side) * (STEP_W * 0.5 + off + 0.5 * Math.sin(s * 0.21 + side));
      const z = s < 0 ? -s : c[2];
      const base = s < 0 ? terrainH(x, -s) : c[1];
      for (let top = 0; top < 2; top++) {
        pos.set([x, base + (top ? 2.6 : -3.4), z], v * 3);
        uv.set([s, top], v * 2);
        v++;
      }
      if (s < S1) {
        const a = start + (s - S0) * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(idx);
  const mesh = new Mesh(
    g,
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
          float s = vUv.x, v = vUv.y;
          // densest about tread height (v ≈ 0.57), fading up and down; only round the walker, never
          // in the eye (checked first: most of the curtain is skipped before any texture is read)
          float prof = smoothstep(0.0, 0.5, v)*(1.0 - smoothstep(0.62, 1.0, v));
          float win = smoothstep(uWalker - 9.0, uWalker - 3.0, s)*(1.0 - smoothstep(uWalker + 26.0, uWalker + 44.0, s));
          float dist = length(uCam - vW);
          float k = prof*win*smoothstep(2.5, 11.0, dist)*uFx.z;
          if (k < 0.01) discard;
          vec4 n = texture2D(tNoise, vec2(s*0.045 - uTime*0.006, v*0.22 - uTime*0.02));
          vec4 m = texture2D(tNoise, vec2(s*0.12 + uTime*0.01 + 0.5, v*0.5 - uTime*0.045));
          float wisp = smoothstep(0.3, 0.9, n.x*0.65 + m.y*0.55);
          float a = k*wisp*(1.0 + 0.6*uRush);
          vec3 col = mix(DREAM_GOLD, DREAM_GLOW, m.z)*a*0.07;
          gl_FragColor = worldGlow(fadeFog(col, vW));
        }`,
    }),
  );
  mesh.renderOrder = 3;
  mesh.frustumCulled = false;
  return { mesh };
}

// The child is drawn from the same shapes the UI layer uses (src/art/child.ts, the seated pose), so
// the two never drift apart. 1 drawing unit = 2.4 cm: the standing poses there are 48 units tall, a
// child of about 1.15 m.
const UNIT = 0.024;
const CROP = { x0: 6, x1: 42, y0: 15, y1: 60 }; // the part of the pose's box that holds the figure
const SEAT_X = 21; // where the body rests on the step, in drawing units

/** The silhouette as a texture (its soft glow is drawn from it). */
function childTexture() {
  const pose = childPoses.seat;
  const px = 6;
  const canvas = document.createElement('canvas');
  canvas.width = (CROP.x1 - CROP.x0) * px;
  canvas.height = (CROP.y1 - CROP.y0) * px;
  const g = canvas.getContext('2d')!;
  g.scale(px, px);
  g.translate(-CROP.x0, -CROP.y0);
  g.fillStyle = '#fff';
  const re = /<path class="cm-fill"(?: transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)")? d="([^"]+)"\/>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(pose.body))) {
    g.save();
    if (m[1] !== undefined) {
      g.translate(Number(m[1]), Number(m[2]));
      g.rotate((Number(m[3]) * Math.PI) / 180);
    }
    g.fill(new Path2D(m[4]));
    g.restore();
  }
  const tex = new CanvasTexture(canvas);
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

/**
 * 어린 나. A small figure sitting on the edge of the first step, leaning back on one hand, head
 * lifted toward the stairs and the star, made of glowing gold dreamsand grains that fill its
 * silhouette (no face, no expression). The grains shimmer in place; now and then a few leave the
 * head and shoulders and drift up toward the star. A soft glow of the same shape sits behind them,
 * so the figure still reads where the grains are smaller than a pixel. Always turned so that it is
 * seen in profile, looking up the stairs.
 */
export function createChild(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const group = new Group();
  const [cx, cy, cz] = CHILD_POS;
  const ground = childPoses.seat.ground;
  const ORIGIN = `vec3(${cx.toFixed(3)}, ${cy.toFixed(3)}, ${cz.toFixed(3)})`;
  const FRAME = /* glsl */ `
    const vec3 ORIGIN = ${ORIGIN};
    vec3 childFwd(){ vec3 t = uCam - ORIGIN; return normalize(vec3(t.x, 0.0, t.z) + 1e-4); }
  `;

  // ── grains ──
  const probe = childGrains('seat', 1.2, 11, false); // (only the area: coarse, no outline distances)
  const spacing = Math.sqrt(probe.area / Math.max(200, spec.childGrains));
  const { grains } = childGrains('seat', spacing, 7);
  const n = grains.length;
  const aG = new Float32Array(n * 3);
  const aRim = new Float32Array(n);
  const aR = new Float32Array(n * 4);
  let s = 0x2f6b1d;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < n; i++) {
    const gr = grains[i];
    // a little body: grains spread toward and away from the eye, less so near the outline
    const thick = Math.min(gr.edge, 3.2) * UNIT * 0.8;
    aG.set([(gr.x - SEAT_X) * UNIT, (ground - gr.y) * UNIT, (rnd() * 2 - 1) * thick], i * 3);
    aRim[i] = gr.edge < spacing * 1.2 ? 1 : 0;
    aR.set([gr.r, rnd(), rnd(), rnd()], i * 4);
  }
  const top = (ground - 15) * UNIT; // height of the head
  const gg = new BufferGeometry();
  gg.setAttribute('position', new BufferAttribute(aG, 3));
  gg.setAttribute('aRim', new BufferAttribute(aRim, 1));
  gg.setAttribute('aR', new BufferAttribute(aR, 4));
  const grainPts = new Points(
    gg,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        ${FRAME}
        attribute vec4 aR;
        attribute float aRim;
        varying vec3 vC;
        void main(){
          vec3 fwd = childFwd();
          vec3 right = vec3(fwd.z, 0.0, -fwd.x);
          // each grain circles its place a little
          float t = uTime*(0.5 + 0.9*aR.y) + aR.z*6.2832;
          vec3 local = position + vec3(cos(t), sin(t*1.3), sin(t))*0.0035;
          vec3 wp = ORIGIN + right*local.x + vec3(0.0, local.y, 0.0) + fwd*local.z;
          // a few leave the head and shoulders and rise toward the star, then come back
          float upper = smoothstep(${(top * 0.55).toFixed(3)}, ${(top * 0.8).toFixed(3)}, local.y);
          float drifter = step(0.9, aR.w)*upper;
          float tau = fract(uTime/(3.2 + 2.4*aR.y) + aR.z);
          vec3 rise = vec3(0.0, 0.75, 0.0) + vec3(STAR_DIR.x, 0.0, STAR_DIR.z)*0.45;
          wp += drifter*(rise*tau*(1.0 + 0.6*aR.x) + right*sin(tau*6.0 + aR.x*9.0)*0.05*tau);
          float a = mix(1.0, smoothstep(0.0, 0.12, tau)*(1.0 - smoothstep(0.55, 1.0, tau)), drifter);

          vec4 mv = viewMatrix*vec4(wp, 1.0);
          float depth = max(-mv.z, 0.1);
          float px = (0.0035 + 0.003*aR.x)*uProj/depth;        // radius, pixels
          float rp = max(px, 0.75);
          float e = px*px/(rp*rp);
          float tw = 0.5 + 0.5*sin(uTime*(1.6 + 4.0*aR.y) + aR.x*40.0);
          float rim = aRim;
          // gold, not white: the grains overlap, so each is faint (the rim catches more light)
          vec3 col = mix(DREAM_AMBER, DREAM_GOLD, aR.x*0.6 + rim*0.4)*(0.6 + 0.8*rim + 0.6*drifter)*(0.65 + 0.35*tw);
          col += DREAM_GLOW*pow(tw, 30.0)*step(0.8, aR.y)*1.6;
          vC = col*a*e;
          gl_PointSize = rp*2.0 + 1.0;
          if (a*e < 0.002) mv.z = 1e5;
          gl_Position = projectionMatrix*mv;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec3 vC;
        void main(){
          vec2 q = gl_PointCoord - 0.5;
          float r2 = dot(q, q)*4.0;
          if (r2 > 1.0) discard;
          gl_FragColor = worldGlow(vC*(exp(-r2*4.0)*0.8 + exp(-r2*20.0)*0.9));
        }`,
    }),
  );
  grainPts.renderOrder = 5;
  grainPts.frustumCulled = false;

  // ── behind the grains: a dim body (so the figure reads against lit sand) and a soft halo ──
  const w = (CROP.x1 - CROP.x0) * UNIT;
  const h = (CROP.y1 - CROP.y0) * UNIT;
  const seatUp = (CROP.y1 - ground) * UNIT; // seat line above the bottom of the plane
  const shiftX = ((CROP.x0 + CROP.x1) / 2 - SEAT_X) * UNIT;
  const tChild = { value: childTexture() };
  const plane = new PlaneGeometry(w, h);
  const layer = (halo: boolean) =>
    new Mesh(
      plane,
      new ShaderMaterial({
        uniforms: { ...shared, tChild },
        defines: { ...defines, ...(halo ? { HALO: '' } : {}) },
        transparent: true,
        depthWrite: false,
        blending: halo ? AdditiveBlending : NormalBlending,
        vertexShader: /* glsl */ `
          ${COMMON_GLSL}
          ${FRAME}
          varying vec2 vUv;
          void main(){
            vec3 fwd = childFwd();
            vec3 right = vec3(fwd.z, 0.0, -fwd.x);
            vUv = uv;
            vec3 wp = ORIGIN - fwd*0.03 + right*(position.x + ${shiftX.toFixed(4)}) + vec3(0.0, position.y + ${(h / 2 - seatUp).toFixed(4)}, 0.0);
            gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
          }`,
        fragmentShader: /* glsl */ `
          ${COMMON_GLSL}
          ${OUT_GLSL}
          ${FRAME}
          uniform sampler2D tChild;
          varying vec2 vUv;
          void main(){
            float a = texture2D(tChild, vUv).a;
            #ifdef HALO
            // a soft glow of the silhouette (a small blur)
            vec2 o = vec2(0.035, 0.028);
            a = a*0.4 + (texture2D(tChild, vUv + o).a + texture2D(tChild, vUv - o).a
                + texture2D(tChild, vUv + vec2(o.x, -o.y)).a + texture2D(tChild, vUv + vec2(-o.x, o.y)).a)*0.15;
            if (a < 0.004) discard;
            float breath = 0.85 + 0.15*sin(uTime*0.9);
            gl_FragColor = worldGlow(fadeFog(mix(DREAM_AMBER, DREAM_GOLD, 0.5)*a*0.16*breath, ORIGIN));
            #else
            // the body: deep warm dusk, mostly opaque, so the grains glow against it
            if (a < 0.02) discard;
            gl_FragColor = worldOut(applyFog(SAND_SHADOW*0.8 + DREAM_EMBER*0.012, ORIGIN), a*0.72);
            #endif
          }`,
      }),
    );
  const body = layer(false);
  const halo = layer(true);
  body.renderOrder = 4.4;
  halo.renderOrder = 4.6;
  for (const m of [body, halo]) m.frustumCulled = false;
  group.add(body, halo, grainPts);

  // ── moon shadow, laid on the sand (a figure of light still stands in the moonlight's way) ──
  const len = 0.8 / Math.tan(Math.asin(MOON_DIR[1]));
  const hl = Math.hypot(MOON_DIR[0], MOON_DIR[2]);
  const dx = -MOON_DIR[0] / hl;
  const dz = -MOON_DIR[2] / hl;
  const rows = 8;
  const sp = new Float32Array((rows + 1) * 2 * 3);
  const suv = new Float32Array((rows + 1) * 2 * 2);
  const si: number[] = [];
  for (let r = 0; r <= rows; r++) {
    const t = r / rows;
    for (let c = 0; c < 2; c++) {
      const side = (c * 2 - 1) * (0.22 + 0.1 * t);
      const x = cx + dx * len * t - dz * side;
      const z = cz + dz * len * t + dx * side;
      const o = r * 2 + c;
      sp[o * 3] = x;
      sp[o * 3 + 1] = terrainH(x, z) + 0.035;
      sp[o * 3 + 2] = z;
      suv[o * 2] = c * 2 - 1;
      suv[o * 2 + 1] = t;
    }
    if (r < rows) {
      const a = r * 2;
      si.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  const sg = new BufferGeometry();
  sg.setAttribute('position', new BufferAttribute(sp, 3));
  sg.setAttribute('uv', new BufferAttribute(suv, 2));
  sg.setIndex(si);
  const shadow = new Mesh(
    sg,
    new ShaderMaterial({
      uniforms: shared,
      defines,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec2 vUv;
        void main(){
          float a = (1.0 - vUv.x*vUv.x)*smoothstep(1.0, 0.25, vUv.y)*smoothstep(0.0, 0.04, vUv.y);
          gl_FragColor = worldOut(vec3(0.002, 0.004, 0.010), a*0.42);
        }`,
    }),
  );
  shadow.renderOrder = 2;
  shadow.frustumCulled = false;
  group.add(shadow);

  return { group, grains: n };
}
