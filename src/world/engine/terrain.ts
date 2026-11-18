// Moonlit dunes. Heights come from layout.terrainH on the CPU (one mesh, built once);
// ripples, glints, wet banks, river light and blowing sand are done per pixel.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, type IUniform } from 'three';
import { COMMON_GLSL, OUT_GLSL } from './glsl';
import { MOON_DIR, terrainH } from './layout';
import type { TierSpec } from '../config';

const CENTRE_Z = -45;
/** Dense cells near the stairs, coarse toward the horizon. */
const spread = (u: number) => u * 86 + u * u * u * 760;

export function createTerrain(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const [nx, nz] = spec.terrain;
  const vx = nx + 1;
  const vz = nz + 1;
  const pos = new Float32Array(vx * vz * 3);
  for (let j = 0; j < vz; j++) {
    const z = CENTRE_Z + spread((j / nz) * 2 - 1);
    for (let i = 0; i < vx; i++) {
      const x = spread((i / nx) * 2 - 1);
      const o = (j * vx + i) * 3;
      pos[o] = x;
      pos[o + 1] = terrainH(x, z);
      pos[o + 2] = z;
    }
  }
  const index = new Uint32Array(nx * nz * 6);
  let k = 0;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * vx + i;
      const b = a + 1;
      const c = a + vx;
      const d = c + 1;
      index[k++] = a;
      index[k++] = c;
      index[k++] = b;
      index[k++] = b;
      index[k++] = c;
      index[k++] = d;
    }
  }
  // Moon shadows cast by the dunes, marched once over the grid itself (no noise calls).
  const xs = new Float32Array(vx);
  const zs = new Float32Array(vz);
  for (let i = 0; i < vx; i++) xs[i] = pos[i * 3];
  for (let j = 0; j < vz; j++) zs[j] = pos[j * vx * 3 + 2];
  const cell = (arr: Float32Array, v: number) => {
    let lo = 0;
    let hi = arr.length - 1;
    if (v <= arr[0]) return 0;
    if (v >= arr[hi]) return hi - 1e-4;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (arr[m] <= v) lo = m;
      else hi = m;
    }
    return lo + (v - arr[lo]) / (arr[hi] - arr[lo]);
  };
  const heightAt = (x: number, z: number) => {
    const fi = cell(xs, x);
    const fj = cell(zs, z);
    const i = Math.floor(fi);
    const j = Math.floor(fj);
    const tx = fi - i;
    const tz = fj - j;
    const o = (j * vx + i) * 3 + 1;
    const a = pos[o];
    const b = pos[o + 3];
    const c = pos[o + vx * 3];
    const d = pos[o + vx * 3 + 3];
    return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz;
  };
  const hl = Math.hypot(MOON_DIR[0], MOON_DIR[2]);
  const mx = MOON_DIR[0] / hl;
  const mz = MOON_DIR[2] / hl;
  const climb = MOON_DIR[1] / hl;
  const shade = new Float32Array(vx * vz * 2); // moon shadow, crest
  for (let v = 0; v < vx * vz; v++) {
    const x = pos[v * 3];
    const y = pos[v * 3 + 1];
    const z = pos[v * 3 + 2];
    let lit = 1;
    if (Math.abs(x) < 520 && Math.abs(z - CENTRE_Z) < 520) {
      for (let t = 1.5; t < 260 && lit > 0; t *= 1.22) {
        const clear = y + 0.25 + climb * t - heightAt(x + mx * t, z + mz * t);
        lit = Math.min(lit, (7 * clear) / t + 0.5);
      }
    }
    shade[v * 2] = Math.max(0, lit);
    // how much of a crest this is: higher than its surroundings a few metres out
    const d = 2.5;
    const around = (heightAt(x + d, z) + heightAt(x - d, z) + heightAt(x, z + d) + heightAt(x, z - d)) / 4;
    shade[v * 2 + 1] = Math.min(1, Math.max(0, (y - around) * 1.6));
  }

  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3));
  geo.setAttribute('aShade', new BufferAttribute(shade, 2));
  geo.setIndex(new BufferAttribute(index, 1));
  geo.computeVertexNormals();

  const mat = new ShaderMaterial({
    uniforms: shared,
    defines,
    vertexShader: /* glsl */ `
      ${COMMON_GLSL}
      varying vec3 vW;
      varying vec3 vN;
      varying float vShore;
      attribute vec2 aShade;
      varying vec2 vShade2;
      void main(){
        vShade2 = aShade;
        vW = position;
        vN = normal;
        vShore = abs(riverD(position.xz)) - riverW(position.x);
        gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      ${COMMON_GLSL}
        ${OUT_GLSL}
      varying vec3 vW;
      varying vec3 vN;
      varying float vShore;
      varying vec2 vShade2;
      void main(){
        float vShade = vShade2.x, crest = vShade2.y;
        vec3 N = normalize(vN);
        vec3 toCam = uCam - vW;
        float dist = length(toCam);
        vec3 V = toCam/dist;
        vec2 p = vW.xz;

        // wind ripples at three sizes: finger-wide ones at your feet, hand-wide ones
        // in patches, and a slow swell that reads from far off
        float nearF = 1.0 - smoothstep(12.0, 52.0, dist);
        float closeF = 1.0 - smoothstep(5.0, 20.0, dist);
        float midF = 1.0 - smoothstep(60.0, 230.0, dist);
        float patches = smoothstep(0.28, 0.72, vnoise(p*0.027 + 3.0));
        float patches2 = smoothstep(0.35, 0.8, vnoise(p*0.011 + 31.0));
        float wv = vnoise(p*0.045)*7.0 + vnoise(p*0.23)*1.6;
        vec2 rd = vec2(0.87, 0.49);
        float along = dot(p, rd);
        #ifdef LITE
        float ph0 = along*27.0 + wv*5.0;
        #else
        float ph0 = along*27.0 + wv*5.0 + vnoise(p*1.3)*2.0;
        #endif
        float ph1 = along*11.0 + wv*2.6;
        float ph2 = dot(p, vec2(0.78, 0.63))*2.3 + vnoise(p*0.016)*14.0 + wv*0.6;
        float flatness = smoothstep(0.62, 0.93, N.y);
        float g = cos(ph0)*0.11*closeF
                + cos(ph1 + 0.45*sin(ph1))*0.15*nearF*(0.15 + 0.85*patches)
                + cos(ph2 + 0.5*sin(ph2))*0.075*midF*patches2;
        float grain = (vnoise(p*29.0) - 0.5)*0.26*nearF;
        // soft unevenness a few metres across: wind-packed sand is never a plane
        vec2 swell = (vec2(vnoise(p*0.19 + 5.0), vnoise(p*0.19 + 41.0)) - 0.5)*0.17*midF;
        #ifndef LITE
        swell += (vec2(vnoise(p*0.62), vnoise(p*0.62 + 17.0)) - 0.5)*0.11*nearF;
        #endif
        N = normalize(N + vec3(rd.x, 0.0, rd.y)*g*flatness + vec3(grain + swell.x, 0.0, swell.y - grain));

        // sand colour: paler on crests and ripple tops, darker in hollows, never one flat tone
        float tone = 0.80 + 0.26*vnoise(p*0.03 + 9.0) + 0.05*sin(ph1)*nearF*flatness*patches + 0.10*crest;
        #ifndef LITE
        tone += 0.07*(vnoise(p*0.9) - 0.5) + 0.05*(vnoise(p*17.0) - 0.5)*nearF;
        #endif
        vec3 albedo = SAND*tone;

        // the wet band where water laps the bank
        float lap = 0.05*sin(uFlow*1.3 + p.x*0.45) + 0.04*sin(uFlow*0.7 - p.x*0.17);
        float wet = 1.0 - smoothstep(0.0, 0.40, vW.y + lap);
        albedo *= mix(1.0, 0.30, wet);

        float ndl = dot(N, MOON_DIR);
        float diff = max((ndl + 0.04)/1.04, 0.0)*1.9;            // raking light: faces toward the moon stand out
        diff *= smoothstep(0.0, 1.0, vShade);                     // shadows the dunes cast on each other
        vec3 col = albedo*(MOON_COL*diff + SKY_AMB*(0.55 + 0.55*N.y));
        // sand glows at grazing angles, and the crest of a dune catches a line of light
        float rim = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 4.0);
        col += albedo*MOON_COL*rim*0.36*max(ndl + 0.35, 0.0)*(0.25 + 0.75*vShade);
        col += albedo*MOON_COL*crest*(0.35 + 1.1*rim)*smoothstep(0.2, 1.0, vShade)*0.9;

        // river light on the banks
        float glow = riverGlow(vW);
        vec3 Lr = riverLightDir(vW);
        float rl = max(dot(N, Lr)*0.6 + 0.4, 0.0);
        float reach = max(vShore, 0.0);
        float spill = (0.6*exp(-reach/8.0) + 0.4*exp(-reach/30.0))/(1.0 + vW.y*vW.y/85.0)*(0.86 + 0.14*sin(uFlow*1.1 - p.x*0.21));
        col += mix(albedo, vec3(0.7), 0.4)*RIVER_COL*spill*rl*1.05;
        // wet sand mirrors the glow
        float fres = pow(clamp(1.0 - dot(N, V), 0.0, 1.0), 3.0);
        col += RIVER_COL*wet*(0.12 + 0.88*fres)*0.5*(0.8 + 0.2*sin(uFlow*2.0 + p.x*0.9));

        // glints
        float sp = sparkle(p, N, V, MOON_DIR, dist, 44.0)*2.6;
        #ifndef LITE
        sp += sparkle(p + 11.3, N, V, MOON_DIR, dist, 9.0)*1.3;
        #endif
        col += vec3(0.80, 0.88, 1.0)*sp*(1.0 - wet)*vShade;
        #ifndef LITE
        col += RIVER_COL*sparkle(p + 31.7, N, V, -Lr, dist, 38.0)*glow*2.0;
        #endif

        // sand blowing low over the surface
        float sx = dot(p, WIND);
        float sy = dot(p, vec2(-WIND.y, WIND.x));
        float st = vnoise(vec2(sx*0.085 - uTime*0.55, sy*0.75 + vnoise(vec2(sx*0.02, sy*0.1))*3.0));
        st = pow(smoothstep(0.52, 0.95, st), 2.0)*vnoise(vec2(sx*0.5 - uTime*2.4, sy*2.6));
        col += albedo*(MOON_COL*(0.3 + 0.7*diff) + RIVER_COL*glow*0.3)*st*0.9*midF*flatness*(1.0 - wet);

        col = applyFog(col, vW);
        gl_FragColor = worldOut(col, 1.0);
      }`,
  });
  const mesh = new Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh };
}
