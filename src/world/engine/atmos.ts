// Airborne dust near the eye (depth and parallax), and the child on the first step.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Group,
  LinearFilter,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
  type IUniform,
} from 'three';
import { COMMON_GLSL, OUT_GLSL } from './glsl';
import { CHILD_POS, MOON_DIR, terrainH } from './layout';
import type { TierSpec } from '../config';
import { childPoses } from '../../art/child';

export function createMotes(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const n = spec.motes;
  const pos = new Float32Array(n * 3);
  const rnd = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) {
    pos[i] = Math.random();
    rnd[i] = Math.random();
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aRnd', new BufferAttribute(rnd, 3));
  const points = new Points(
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
        varying vec4 vC;
        const vec3 BOX = vec3(46.0, 16.0, 46.0);
        void main(){
          vec3 drift = vec3(WIND.x, -0.06, WIND.y)*uTime*(1.2 + 2.2*aRnd.x)*(1.0 + 1.5*uRush);
          drift.y += sin(uTime*0.4 + aRnd.y*30.0)*0.4;
          vec3 wp = mod(position*BOX + drift - uCam + BOX*0.5, BOX) - BOX*0.5 + uCam;
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          float d = -mv.z;
          float size = (0.03 + 0.05*aRnd.z)*uProj/max(d, 0.1);
          float fade = smoothstep(0.6, 2.5, d)*(1.0 - smoothstep(14.0, 23.0, length(wp - uCam)));
          float tw = 0.5 + 0.5*sin(uTime*(2.0 + 5.0*aRnd.y) + aRnd.x*60.0);
          float alpha = fade*clamp(size, 0.2, 1.0)*(0.16 + 0.5*tw*tw)*smoothstep(-0.2, 0.6, wp.y);
          vec3 col = SAND*(MOON_COL*1.5 + RIVER_COL*riverGlow(wp)*1.3);
          vC = vec4(col*alpha, 1.0);
          gl_PointSize = clamp(size, 1.0, 9.0);
          if (alpha < 0.004) mv.z = 1e5;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec4 vC;
        void main(){
          float r = length(gl_PointCoord - 0.5)*2.0;
          gl_FragColor = worldOut(vC.rgb*smoothstep(1.0, 0.2, r), 1.0);
        }`,
    }),
  );
  points.renderOrder = 6;
  points.frustumCulled = false;
  return { points };
}

// The child is drawn from the same shapes the UI layer uses (src/art/child.ts,
// the seated pose), so the two never drift apart. 1 drawing unit = 2.4 cm: the
// standing poses there are 48 units tall, a child of about 1.15 m.
const UNIT = 0.024;
const CROP = { x0: 6, x1: 42, y0: 15, y1: 60 }; // the part of the pose's box that holds the figure
const SEAT_X = 21; // where the body rests on the step, in drawing units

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
  let drawn = 0;
  while ((m = re.exec(pose.body))) {
    g.save();
    if (m[1] !== undefined) {
      g.translate(Number(m[1]), Number(m[2]));
      g.rotate((Number(m[3]) * Math.PI) / 180);
    }
    g.fill(new Path2D(m[4]));
    g.restore();
    drawn++;
  }
  if (!drawn) {
    // the drawing changed shape: fall back to a plain seated mass rather than nothing
    g.beginPath();
    g.ellipse(21, 24, 4.2, 4.8, 0, 0, Math.PI * 2);
    g.rect(16.5, 30, 7, 16);
    g.rect(19.5, 41.5, 12, 4.5);
    g.rect(28.5, 43, 3.5, 15);
    g.fill();
  }
  const tex = new CanvasTexture(canvas);
  tex.minFilter = LinearFilter;
  tex.magFilter = LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

/**
 * 어린 나. A small figure sitting on the edge of the first step, leaning back on
 * one hand, head lifted toward the stairs and the star. Only a silhouette, in
 * profile, always turned so that it looks up the stairs.
 */
export function createChild(_spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const group = new Group();
  const [cx, cy, cz] = CHILD_POS;
  const w = (CROP.x1 - CROP.x0) * UNIT;
  const h = (CROP.y1 - CROP.y0) * UNIT;
  const seatUp = (CROP.y1 - childPoses.seat.ground) * UNIT; // seat line above the bottom of the plane
  const shiftX = ((CROP.x0 + CROP.x1) / 2 - SEAT_X) * UNIT;

  const figure = new Mesh(
    new PlaneGeometry(w, h),
    new ShaderMaterial({
      uniforms: { ...shared, tChild: { value: childTexture() } },
      defines,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        varying vec2 vUv;
        varying vec2 vMoon;
        varying float vFill;
        const vec3 ORIGIN = vec3(${cx.toFixed(3)}, ${cy.toFixed(3)}, ${cz.toFixed(3)});
        void main(){
          vec3 toCam = uCam - ORIGIN;
          vec3 fwd = normalize(vec3(toCam.x, 0.0, toCam.z));
          vec3 right = vec3(fwd.z, 0.0, -fwd.x);
          vUv = uv;
          vec3 wp = ORIGIN + right*(position.x + ${shiftX.toFixed(4)}) + vec3(0.0, position.y + ${(h / 2 - seatUp).toFixed(4)}, 0.0);
          vMoon = normalize(vec2(dot(MOON_DIR, right), MOON_DIR.y));
          // the side that faces the river is lit by it
          vFill = max(dot(fwd, riverLightDir(ORIGIN + vec3(0.0, 0.5, 0.0))), 0.0)*riverGlow(ORIGIN);
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        uniform sampler2D tChild;
        varying vec2 vUv;
        varying vec2 vMoon;
        varying float vFill;
        void main(){
          float a = texture2D(tChild, vUv).a;
          if (a < 0.02) discard;
          // moonlight catches the edge that faces the moon
          float lit = a*(1.0 - texture2D(tChild, vUv + vMoon*vec2(0.022, 0.018)).a);
          float edge = a*(1.0 - texture2D(tChild, vUv - vMoon*vec2(0.03, 0.025)).a);
          vec3 col = vec3(0.0035, 0.0070, 0.0160);
          col += SAND*MOON_COL*lit*1.5;
          col += SAND*RIVER_COL*vFill*(0.30 + 0.5*edge);
          col = applyFog(col, vec3(${cx.toFixed(2)}, ${cy.toFixed(2)}, ${cz.toFixed(2)}));
          gl_FragColor = worldOut(col, a);
        }`,
    }),
  );
  figure.renderOrder = 3;
  figure.frustumCulled = false;
  group.add(figure);

  // moon shadow, laid on the sand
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
          gl_FragColor = worldOut(vec3(0.002, 0.004, 0.010), a*0.62);
        }`,
    }),
  );
  shadow.renderOrder = 2;
  shadow.frustumCulled = false;
  group.add(shadow);

  return { group };
}
