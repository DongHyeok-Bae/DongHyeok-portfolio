// GLSL shared by every material of the world.
import { LAYOUT_GLSL, MOON_DIR, STAR_DIR } from './layout';

const v3 = (a: readonly number[]) => `vec3(${a.map((n) => n.toFixed(5)).join(', ')})`;

export const NOISE_GLSL = /* glsl */ `
float hash11(float p){ p = fract(p*0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }
float hash31(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y)*p3.z); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.0 - 2.0*f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float vnoise3(vec3 p){
  vec3 i = floor(p), f = fract(p);
  f = f*f*(3.0 - 2.0*f);
  float a = mix(hash31(i), hash31(i + vec3(1,0,0)), f.x);
  float b = mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x);
  float c = mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x);
  float d = mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x);
  return mix(mix(a, b, f.y), mix(c, d, f.y), f.z);
}
float fbm2(vec2 p){
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { s += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; }
  return s;
}
`;

/**
 * Uniforms every material receives (see engine.ts `shared`), palette, light and
 * the tone curve. With DIRECT_OUT (lowest tier) materials write display colour
 * themselves (OUT_GLSL); otherwise they write linear light and the post chain finishes it.
 */
export const COMMON_GLSL = /* glsl */ `
uniform float uTime;
uniform float uFlow;
uniform float uRush;
uniform float uWalker;
uniform float uProj;
uniform float uGrow;
uniform vec3 uCam;

const vec3 MOON_DIR = ${v3(MOON_DIR)};
const vec3 STAR_DIR = ${v3(STAR_DIR)};
const vec3 MOON_COL = vec3(0.215, 0.212, 0.232);
const vec3 SKY_AMB = vec3(0.0055, 0.0115, 0.027);
const vec3 SAND = vec3(0.62, 0.525, 0.37);      // #CDBB95
const vec3 RIVER_COL = vec3(0.074, 0.753, 1.0); // #4DE1FF
const vec3 HORIZON = vec3(0.0055, 0.0150, 0.0370);
#define EXPOSURE 1.3
${NOISE_GLSL}
${LAYOUT_GLSL}

vec3 tonemap(vec3 c){
  c = 1.0 - exp(-max(c, vec3(0.0))*EXPOSURE);
  return pow(c, vec3(1.0/2.2));
}
// Night air: things fade toward the horizon colour with distance, a little more
// in the low ground, and the haze over the river carries some of its light.
vec3 applyFog(vec3 col, vec3 wp){
  float d = length(wp - uCam)/300.0;
  float f = 1.0 - exp(-d*d*mix(1.35, 0.8, smoothstep(0.0, 28.0, wp.y)));
  float nearRiver = exp(-max(abs(riverD(wp.xz)) - riverW(wp.x), 0.0)/55.0);
  return mix(col, HORIZON + RIVER_COL*0.010*nearRiver, f);
}

// Light that the river throws on things: strength, and where it comes from.
float riverGlow(vec3 wp){
  float shore = max(abs(riverD(wp.xz)) - riverW(wp.x), 0.0);
  float h = max(wp.y, 0.0);
  float pulse = 0.86 + 0.14*sin(uFlow*1.1 - wp.x*0.21);
  return (0.86*exp(-shore/6.5) + 0.14*exp(-shore/26.0))/(1.0 + h*h/85.0)*pulse*(1.0 + 0.5*uRush);
}
vec3 riverLightDir(vec3 wp){
  float d = riverD(wp.xz);
  float s = riverDz(wp.x);
  vec2 n = normalize(vec2(-s, 1.0));
  float out_ = smoothstep(0.5, 1.5, abs(d)/riverW(wp.x));
  vec3 side = vec3(-sign(d)*n.x, -0.22 - wp.y*0.05, -sign(d)*n.y);
  return normalize(mix(vec3(0.0, -1.0, 0.0), side, out_));
}
// Grains that catch the light for a moment.
float sparkle(vec2 p, vec3 N, vec3 V, vec3 L, float dist, float freq){
  float fade = 1.0 - smoothstep(220.0/freq, 2000.0/freq, dist);
  vec2 q = p*freq;
  vec2 c = floor(q);
  float h = hash21(c);
  vec3 rn = normalize(N + (vec3(hash21(c + 3.1), hash21(c + 7.7), hash21(c + 11.3)) - 0.5)*1.7);
  float s = pow(max(dot(reflect(-L, rn), V), 0.0), 42.0);
  float m = smoothstep(0.5, 0.12, length(fract(q) - 0.5));
  return step(0.84, h)*s*m*fade;
}
`;

/** Final colour of a fragment. Fragment shaders only (it dithers by pixel position). */
export const OUT_GLSL = /* glsl */ `
vec4 worldOut(vec3 c, float a){
#ifdef DIRECT_OUT
  c = tonemap(c) + (hash21(gl_FragCoord.xy) - 0.5)/255.0;
#endif
  return vec4(c, a);
}
`;

/** Fullscreen triangle vertex shader. */
export const FS_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
