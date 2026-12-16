// GLSL shared by every material of the world.
import { PALETTE_GLSL } from '../palette';
import { LAYOUT_GLSL, MOON_DIR, STAR_DIR } from './layout';

const v3 = (a: readonly number[]) => `vec3(${a.map((n) => n.toFixed(5)).join(', ')})`;

export const NOISE_GLSL = /* glsl */ `
float hash11(float p){ p = fract(p*0.1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx)*0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y)*p3.z); }
float hash31(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y)*p3.z); }
vec3 hash33(vec3 p3){
  p3 = fract(p3*vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx)*p3.zyx);
}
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
 * The tone curve and the grade: scene-linear light → display sRGB.
 * AgX (Blender / Filament, as in three's tonemapping chunk) with a small look on the sigmoid
 * (uPunch deepens, uSat restores colour so gold stays gold and the night stays blue), then a
 * split tone in display space: shadows lean indigo, highlights lean gold. Zero stays zero, so
 * additive layers on the lowest tier (which grade per material) do not lift their own quads.
 * Uniform values come from look.ts, per scene, interpolated by progress.
 */
export const GRADE_GLSL = /* glsl */ `
uniform float uExposure;
uniform float uPunch;
uniform float uSat;
uniform float uSplit;
uniform float uVignette;
uniform vec2 uRes;

vec3 agxCurve(vec3 x){
  vec3 x2 = x*x, x4 = x2*x2;
  return 15.5*x4*x2 - 40.14*x4*x + 31.96*x4 - 6.868*x2*x + 0.4298*x2 + 0.1191*x - 0.00232;
}
vec3 agxTone(vec3 c){
  const mat3 SRGB_TO_2020 = mat3(vec3(0.6274, 0.0691, 0.0164), vec3(0.3293, 0.9195, 0.0880), vec3(0.0433, 0.0113, 0.8956));
  const mat3 R2020_TO_SRGB = mat3(vec3(1.6605, -0.1246, -0.0182), vec3(-0.5876, 1.1329, -0.1006), vec3(-0.0728, -0.0083, 1.1187));
  const mat3 INSET = mat3(
    vec3(0.856627153315983, 0.137318972929847, 0.11189821299995),
    vec3(0.0951212405381588, 0.761241990602591, 0.0767994186031903),
    vec3(0.0482516061458583, 0.101439036467562, 0.811302368396859));
  const mat3 OUTSET = mat3(
    vec3(1.1271005818144368, -0.1413297634984383, -0.14132976349843826),
    vec3(-0.11060664309660323, 1.157823702216272, -0.11060664309660294),
    vec3(-0.016493938717834573, -0.016493938717834257, 1.2519364065950405));
  const float MIN_EV = -12.47393;
  const float MAX_EV = 4.026069;
  c = INSET*(SRGB_TO_2020*c);
  c = clamp((log2(max(c, vec3(1e-10))) - MIN_EV)/(MAX_EV - MIN_EV), 0.0, 1.0);
  c = max(agxCurve(c), vec3(0.0));
  // look
  c = pow(c, vec3(uPunch));
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = max(l + uSat*(c - l), vec3(0.0));
  c = OUTSET*c;
  c = pow(max(c, vec3(0.0)), vec3(2.2));
  return clamp(R2020_TO_SRGB*c, 0.0, 1.0);
}
vec3 srgbEncode(vec3 c){
  return mix(c*12.92, 1.055*pow(c, vec3(1.0/2.4)) - 0.055, step(vec3(0.0031308), c));
}
/** Darker corners. uv: 0..1 across the screen. Scene-linear, before the tone curve. */
float vignette(vec2 uv){
  vec2 q = uv - 0.5;
  return 1.0 - uVignette*dot(q, q)*1.4;
}
/** Scene-linear → display, with the split tone. */
vec3 displayGrade(vec3 c){
  vec3 d = srgbEncode(agxTone(max(c, vec3(0.0))*uExposure));
  float l = dot(d, vec3(0.2126, 0.7152, 0.0722));
  float sw = 1.0 - smoothstep(0.0, 0.55, l);
  float hw = smoothstep(0.5, 1.0, l);
  d *= mix(vec3(1.0), GRADE_SHADOW_TINT, sw*sw*uSplit);
  d *= mix(vec3(1.0), GRADE_HIGH_TINT, hw*uSplit);
  return d;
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
// the camera's velocity, m/s (zero in stills): streaks of dust and grains when it flies
uniform vec3 uCamVel;
uniform float uWalker;
uniform float uProj;
uniform float uGrow;
uniform vec3 uCam;
// per-scene dreamsand (config.ts SCENE_FX, blended by progress): x swarm, y flow, z haze, w converge
uniform vec4 uFx;

const vec3 MOON_DIR = ${v3(MOON_DIR)};
const vec3 STAR_DIR = ${v3(STAR_DIR)};
${PALETTE_GLSL}
${NOISE_GLSL}
${LAYOUT_GLSL}
${GRADE_GLSL}

// Night air: things fade toward the horizon colour with distance, a little more
// in the low ground, and the haze over the dreamsand flow carries some of its light.
float fogAmount(vec3 wp){
  float d = length(wp - uCam)/300.0;
  return 1.0 - exp(-d*d*mix(1.35, 0.8, smoothstep(0.0, 28.0, wp.y)));
}
vec3 applyFog(vec3 col, vec3 wp){
  float nearRiver = exp(-max(abs(riverD(wp.xz)) - riverW(wp.x), 0.0)/55.0);
  return mix(col, HORIZON + FLOW_COL*0.012*nearRiver, fogAmount(wp));
}
// Light that adds (glows, particles): it fades into the night with distance instead of
// turning into the fog colour, which would lift its whole quad.
vec3 fadeFog(vec3 col, vec3 wp){ return col*(1.0 - fogAmount(wp)); }

// Light that the flow throws on things: strength, and where it comes from.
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
`;

/**
 * Sand: how it takes the light. Fragment shaders only (terrain and stairs). Needs the sand
 * textures (textures.ts: tRipple, tGlitter, tNoise), which are in the engine's shared uniforms.
 *
 *   sandDiffuse — Journey's "diffuse contrast": the up-component of the normal is squashed and the
 *                 result pushed hard (sandTone mixes the two), so a slope turned to the moon is fully lit and one turned
 *                 away falls into the coloured shadow: crisp lit and shadow planes, no grey ramp.
 *   sandSheen   — a rim at grazing angles that only reaches so far (far ground is always seen at
 *                 a grazing angle and would turn milky), max'ed (not added) with a broad, soft
 *                 "ocean" highlight on slopes that face the light.
 *   glint       — single grains flashing. tGlitter holds a random facet per texel; one whose normal
 *                 sits on the half vector flashes far brighter than the sand (HDR: the bloom turns it
 *                 into a small star). Looked up one mip sharper than the footprint (LOD bias −1);
 *                 a mip that averages several facets has a short vector and stays dark, which keeps
 *                 distant sand from shimmering. With TWINKLE a second look-up shifts with the view,
 *                 so glints come and go as the eye moves.
 */
export const SAND_GLSL = /* glsl */ `
uniform sampler2D tRipple;
uniform sampler2D tGlitter;
uniform sampler2D tNoise;
// moonlight on sand that faces it, as a multiple of MOON_COL (the dunes; the stairs take more)
const float SAND_KEY = 3.3;
// how much brighter than lit sand a glint flashes (scene-linear, before the tone curve)
const float GLINT_HDR = 16.0;

float sandDiffuse(vec3 N, vec3 L){
  // (Journey squashes N.y by 0.3 under a high sun; under this low moon, 0.6 keeps flat sand lit)
  return clamp(4.0*dot(vec3(N.x, N.y*0.6, N.z), L), 0.0, 1.0);
}
/** Lit sand against its coloured shadow. Where one turns into the other, light scattered inside the
 *  grains keeps the sand warm (deeper, more saturated gold) instead of a grey half-tone. */
vec3 sandTone(vec3 shade, vec3 lit, float t){
  return mix(shade, lit, t) + lit*vec3(0.55, 0.28, 0.05)*t*(1.0 - t)*1.6;
}
/** Within the lit side, faces turned fully to the light are a little brighter than those it grazes,
 *  so a lit dune keeps its form (the diffuse contrast alone would light all of it the same). */
float sandForm(vec3 N, vec3 L){ return mix(0.8, 1.12, smoothstep(0.05, 0.85, dot(N, L))); }
float sandSheen(vec3 N, vec3 V, vec3 L, float dist, float rimK, float oceanK){
  float rim = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0)*(1.0 - smoothstep(35.0, 160.0, dist));
  float ocean = pow(clamp(dot(N, normalize(L + V)), 0.0, 1.0), 64.0);
  return max(rim*rimK, ocean*oceanK);
}
/** The facet in a glitter texel t (looked up by the caller with textureGrad, footprint ×0.5): its
 *  direction (xyz) and whether it may flash (w). density: the share of facets that may (0..1). */
vec4 facet(vec4 t, vec2 uv, vec2 dx, vec2 dy, vec3 V, float density){
  vec3 g = t.rgb*2.0 - 1.0;
  float len = length(g);
  float on = smoothstep(0.55, 0.9, len)*step(1.0 - density, t.a);
  g /= max(len, 1e-3);
  #ifdef TWINKLE
  vec3 g2 = textureGrad(tGlitter, uv*0.73 + V.xz*0.45 + 0.37, dx*0.73, dy*0.73).rgb*2.0 - 1.0;
  g = normalize(g + g2*0.65);
  #endif
  return vec4(g, on);
}
/** How strongly facet f flashes toward the eye under light L (0..1). */
float glint(vec4 f, vec3 N, vec3 V, vec3 L, float power){
  // facets lean around the surface normal, widely enough to catch a low moon seen at a grazing angle
  vec3 m = normalize(N*0.5 + f.xyz);
  return f.w*pow(clamp(dot(m, normalize(L + V)), 0.0, 1.0), power);
}
`;

/**
 * Simplex noise with its analytic gradient (Ian McEwan, Stefan Gustavson, Ashima Arts; MIT
 * licence), and curl noise built from three of them (Bridson): a divergence-free swirl, so
 * dreamsand pushed by it streams and curls instead of bunching up or spreading out.
 */
export const CURL_GLSL = /* glsl */ `
vec3 sx_mod289(vec3 x){ return x - floor(x*(1.0/289.0))*289.0; }
vec4 sx_mod289(vec4 x){ return x - floor(x*(1.0/289.0))*289.0; }
vec4 sx_permute(vec4 x){ return sx_mod289(((x*34.0) + 10.0)*x); }
vec4 sx_taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314*r; }
float snoiseGrad(vec3 v, out vec3 gradient){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = sx_mod289(i);
  vec4 p = sx_permute(sx_permute(sx_permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_*D.wyz - D.xzx;
  vec4 j = p - 49.0*floor(p*ns.z*ns.z);
  vec4 x_ = floor(j*ns.z);
  vec4 y_ = floor(j - 7.0*x_);
  vec4 x = x_*ns.x + ns.yyyy;
  vec4 y = y_*ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 nm = sx_taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= nm.x; p1 *= nm.y; p2 *= nm.z; p3 *= nm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  vec4 m2 = m*m;
  vec4 m4 = m2*m2;
  vec4 pdotx = vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3));
  vec4 temp = m2*m*pdotx;
  gradient = -8.0*(temp.x*x0 + temp.y*x1 + temp.z*x2 + temp.w*x3);
  gradient += m4.x*p0 + m4.y*p1 + m4.z*p2 + m4.w*p3;
  gradient *= 42.0;
  return 42.0*dot(m4, pdotx);
}
vec3 curlNoise(vec3 p){
  vec3 g1, g2, g3;
  snoiseGrad(p, g1);
  snoiseGrad(p + vec3(31.416, -47.853, 12.679), g2);
  snoiseGrad(p + vec3(-233.145, -113.408, -185.31), g3);
  return vec3(g3.y - g2.z, g1.z - g3.x, g2.x - g1.y);
}
`;

/**
 * Moving gold lights: the heads of the light ribbons (ribbons.ts) throw light on the dunes and the
 * steps as they pass. uDream[i] = (position, strength); DREAM_LIGHTS is set per tier (config.ts
 * dreamLights). Fragment shaders that include this call dreamLight(position, normal) and multiply
 * by their albedo.
 */
export const DREAM_LIGHT_GLSL = /* glsl */ `
#ifdef DREAM_LIGHTS
uniform vec4 uDream[DREAM_LIGHTS];
vec3 dreamLight(vec3 wp, vec3 N){
  float s = 0.0;
  for (int i = 0; i < DREAM_LIGHTS; i++) {
    vec4 L = uDream[i];
    vec3 d = L.xyz - wp;
    float d2 = dot(d, d);
    // wrapped a little: sand scatters the light round onto the faces turned half away
    float nl = max(dot(N, d*inversesqrt(d2 + 1e-4))*0.75 + 0.25, 0.0);
    s += nl*L.w/(1.0 + d2*(1.0/22.0));
  }
  return DREAM_GOLD*s;
}
/** The strongest light (index 0), for gold glints: direction and strength at wp. */
vec4 dreamKey(vec3 wp){
  vec3 d = uDream[0].xyz - wp;
  float d2 = dot(d, d);
  return vec4(d*inversesqrt(d2 + 1e-4), uDream[0].w/(1.0 + d2*(1.0/22.0)));
}
#else
vec3 dreamLight(vec3 wp, vec3 N){ return vec3(0.0); }
vec4 dreamKey(vec3 wp){ return vec4(0.0, 1.0, 0.0, 0.0); }
#endif
`;

/**
 * Final colour of a fragment. Fragment shaders only (it dithers by pixel position).
 * DIRECT_OUT: no post chain, so each material applies the same vignette, tone curve and grade
 * the post chain would (look.ts drives both through the shared uniforms).
 */
export const OUT_GLSL = /* glsl */ `
vec4 worldOut(vec3 c, float a){
#ifdef DIRECT_OUT
  c = displayGrade(c*vignette(gl_FragCoord.xy/uRes)) + (hash21(gl_FragCoord.xy) - 0.5)/255.0;
#endif
  return vec4(c, a);
}
// Light added on top (additive layers: dreamsand, ribbons, the flow). With DIRECT_OUT each layer is
// toned on its own; it skips the split tone there, which would tint faint glow blue and push strong
// gold to orange (the post chain tones the sum, where neither happens). Same as worldOut otherwise.
vec4 worldGlow(vec3 c){
#ifdef DIRECT_OUT
  // Toned one layer at a time and added in display space: the tone curve keeps the hue (it scales by
  // the brightest channel instead of running bright gold to white, as AgX does on its own), and the
  // blue is held back a little, since gold light added onto a blue night would otherwise turn white
  // (in the post chain the sum is toned, in linear light, where neither happens).
  c = max(c, vec3(0.0))*uExposure*vignette(gl_FragCoord.xy/uRes);
  c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 0.85);
  float m = max(c.r, max(c.g, c.b));
  c *= (1.0 - exp(-1.5*m))/max(m, 1e-5);
  c = srgbEncode(c)*vec3(0.97, 1.0, 0.72);
#endif
  return vec4(c, 1.0);
}
`;

/** Fullscreen triangle vertex shader. */
export const FS_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;
