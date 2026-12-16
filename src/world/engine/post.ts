// Post chain: the scene is drawn in linear light to a half-float target, bright
// parts are spread by a small down/up blur pyramid (bloom), then one pass maps the
// result to the display: vignette, AgX tone curve with a look, a split tone (indigo
// shadows, gold highlights), a touch of chromatic aberration on the top tier, and a
// little grain against banding. The grade itself is GRADE_GLSL, the same code the
// lowest tier runs inside its materials, so every tier ends in the same colours.
// On the top tier, near the summit, faint god rays: the bright light around the guide star is
// smeared along lines from the star (a radial blur of the quarter-size bright pass), so the
// streams converging on it and the stairs against it throw shafts of light.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Camera,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoBlending,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type IUniform,
  type WebGLRenderer,
} from 'three';
import { PALETTE_GLSL } from '../palette';
import { FS_VERT, GRADE_GLSL, NOISE_GLSL } from './glsl';
import type { Look } from './look';

export function createPost(
  renderer: WebGLRenderer,
  levels: number,
  msaa: number,
  shared: Record<string, IUniform>,
  withCA: boolean,
  withRays = false,
) {
  const tri = new BufferGeometry();
  tri.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new Mesh(tri);
  quad.frustumCulled = false;
  const cam = new Camera();

  const opts = {
    type: HalfFloatType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    generateMipmaps: false,
  } as const;
  const scene = new WebGLRenderTarget(4, 4, { ...opts, depthBuffer: true, samples: msaa });
  const mips = Array.from({ length: levels }, () => new WebGLRenderTarget(2, 2, { ...opts, depthBuffer: false }));
  const rays = withRays && levels >= 2 ? new WebGLRenderTarget(2, 2, { ...opts, depthBuffer: false }) : null;
  let raysOn = false;

  const mk = (fragmentShader: string, uniforms: Record<string, IUniform>, additive = false, defines = {}) =>
    new ShaderMaterial({
      uniforms,
      defines,
      vertexShader: FS_VERT,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      blending: additive ? AdditiveBlending : NoBlending,
      transparent: additive,
    });

  const bloomU = {
    uThreshold: { value: 1.1 },
    uKnee: { value: 0.5 },
    uHaze: { value: 0.02 },
  };
  const down = mk(
    /* glsl */ `
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst;
    uniform float uThreshold; uniform float uKnee; uniform float uHaze;
    varying vec2 vUv;
    // soft-knee threshold on the brightest channel, so saturated gold blooms as readily as white
    vec3 pre(vec3 c){
      float l = max(c.r, max(c.g, c.b));
      float k = uThreshold*uKnee + 1e-4;
      float s = clamp(l - uThreshold + k, 0.0, 2.0*k);
      s = s*s/(4.0*k);
      float w = max(s, l - uThreshold)/max(l, 1e-4);
      return c*mix(1.0, uHaze + w, uFirst);
    }
    void main(){
      vec3 c = pre(texture2D(tSrc, vUv).rgb)*4.0;
      c += pre(texture2D(tSrc, vUv + uTexel).rgb);
      c += pre(texture2D(tSrc, vUv - uTexel).rgb);
      c += pre(texture2D(tSrc, vUv + vec2(uTexel.x, -uTexel.y)).rgb);
      c += pre(texture2D(tSrc, vUv + vec2(-uTexel.x, uTexel.y)).rgb);
      gl_FragColor = vec4(clamp(c/8.0, vec3(0.0), vec3(48.0)), 1.0);   // also stops a stray bad pixel from blooming
    }`,
    { tSrc: { value: null }, uTexel: { value: new Vector2() }, uFirst: { value: 0 }, ...bloomU },
  );
  const up = mk(
    /* glsl */ `
    uniform sampler2D tSrc; uniform vec2 uTexel;
    varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tSrc, vUv + vec2(-uTexel.x*2.0, 0.0)).rgb;
      c += texture2D(tSrc, vUv + vec2(uTexel.x*2.0, 0.0)).rgb;
      c += texture2D(tSrc, vUv + vec2(0.0, -uTexel.y*2.0)).rgb;
      c += texture2D(tSrc, vUv + vec2(0.0, uTexel.y*2.0)).rgb;
      c += texture2D(tSrc, vUv + vec2(-uTexel.x, uTexel.y)).rgb*2.0;
      c += texture2D(tSrc, vUv + vec2(uTexel.x, uTexel.y)).rgb*2.0;
      c += texture2D(tSrc, vUv + vec2(-uTexel.x, -uTexel.y)).rgb*2.0;
      c += texture2D(tSrc, vUv + vec2(uTexel.x, -uTexel.y)).rgb*2.0;
      gl_FragColor = vec4(c/12.0*0.8, 1.0);
    }`,
    { tSrc: { value: null }, uTexel: { value: new Vector2() } },
    true,
  );
  const raysMat = mk(
    /* glsl */ `
    uniform sampler2D tSrc; uniform vec2 uStar; uniform float uAspect; uniform float uStrength;
    varying vec2 vUv;
    void main(){
      vec2 stepv = (uStar - vUv)*(0.92/float(RAY_N));
      vec2 uv = vUv;
      vec3 acc = vec3(0.0);
      float decay = 1.0;
      for (int i = 0; i < RAY_N; i++) {
        uv += stepv;
        vec2 q = (uv - uStar)*vec2(uAspect, 1.0);
        // only the light near the star feeds the rays
        acc += texture2D(tSrc, uv).rgb*exp(-dot(q, q)*10.0)*decay;
        decay *= 0.955;
      }
      gl_FragColor = vec4(acc*(uStrength/float(RAY_N)), 1.0);
    }`,
    { tSrc: { value: null }, uStar: { value: new Vector2(0.5, 0.5) }, uAspect: { value: 1 }, uStrength: { value: 0 } },
    false,
    { RAY_N: '28' },
  );
  const final = mk(
    /* glsl */ `
    ${PALETTE_GLSL}
    ${NOISE_GLSL}
    ${GRADE_GLSL}
    uniform sampler2D tScene; uniform sampler2D tBloom; uniform float uTime;
    uniform float uBloom; uniform float uCA;
    #ifdef RAYS
    uniform sampler2D tRays; uniform float uRaysOn;
    #endif
    varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tScene, vUv).rgb;
      #ifdef CA
      // the lens splits colour a little toward the corners
      vec2 q = vUv - 0.5;
      vec2 off = q*dot(q, q)*4.0*uCA;
      c.r = texture2D(tScene, vUv + off).r;
      c.b = texture2D(tScene, vUv - off).b;
      #endif
      c = max(c, vec3(0.0)) + texture2D(tBloom, vUv).rgb*uBloom;
      #ifdef RAYS
      c += texture2D(tRays, vUv).rgb*uRaysOn;
      #endif
      c *= vignette(vUv);
      c = displayGrade(c);
      c += (hash21(gl_FragCoord.xy + fract(uTime)*61.0) - 0.5)*(1.6/255.0);
      gl_FragColor = vec4(c, 1.0);
    }`,
    {
      tScene: { value: null },
      tBloom: { value: null },
      uTime: { value: 0 },
      uBloom: { value: 0.9 },
      uCA: { value: 0 },
      uExposure: shared.uExposure,
      uPunch: shared.uPunch,
      uSat: shared.uSat,
      uSplit: shared.uSplit,
      uVignette: shared.uVignette,
      uRes: shared.uRes,
      tRays: { value: rays?.texture ?? null },
      uRaysOn: { value: 0 },
    },
    false,
    { ...(withCA ? { CA: '' } : {}), ...(rays ? { RAYS: '' } : {}) },
  );

  return {
    scene,
    resize(w: number, h: number) {
      scene.setSize(w, h);
      let mw = w;
      let mh = h;
      for (const m of mips) {
        mw = Math.max(2, mw >> 1);
        mh = Math.max(2, mh >> 1);
        m.setSize(mw, mh);
      }
      if (rays) rays.setSize(mips[1].width, mips[1].height);
      raysMat.uniforms.uAspect.value = w / Math.max(1, h);
    },
    /** Compile the passes in the background, each against the kind of target it draws into. */
    compile() {
      const prev = renderer.getRenderTarget();
      const blur = new Scene();
      const out = new Scene();
      for (const [sc, mat] of [[blur, down], [blur, up], [blur, raysMat], [out, final]] as const) {
        const m = new Mesh(tri, mat);
        m.frustumCulled = false;
        sc.add(m);
      }
      renderer.setRenderTarget(mips[0]);
      const a = renderer.compileAsync(blur, cam);
      renderer.setRenderTarget(null);
      const b = renderer.compileAsync(out, cam);
      renderer.setRenderTarget(prev);
      return Promise.all([a, b]);
    },
    /** Bloom and lens settings of the current look. */
    setLook(look: Look) {
      bloomU.uThreshold.value = look.threshold;
      bloomU.uKnee.value = look.knee;
      bloomU.uHaze.value = look.haze;
      final.uniforms.uBloom.value = look.bloom;
      final.uniforms.uCA.value = look.ca;
    },
    /** God rays from the star at screen position uv (0..1), strength 0..1 (0 = skip the pass). */
    setRays(x: number, y: number, strength: number) {
      raysOn = !!rays && strength > 0.004;
      raysMat.uniforms.uStar.value.set(x, y);
      raysMat.uniforms.uStrength.value = strength * 1.6;
      final.uniforms.uRaysOn.value = raysOn ? 1 : 0;
    },
    render(time: number) {
      const autoClear = renderer.autoClear;
      // down
      quad.material = down;
      for (let i = 0; i < mips.length; i++) {
        const src = i === 0 ? scene : mips[i - 1];
        down.uniforms.tSrc.value = src.texture;
        down.uniforms.uTexel.value.set(0.5 / mips[i].width, 0.5 / mips[i].height);
        down.uniforms.uFirst.value = i === 0 ? 1 : 0;
        renderer.setRenderTarget(mips[i]);
        renderer.render(quad, cam);
      }
      // rays, from the bright pass at a quarter size (before the up pass adds into it)
      if (rays && raysOn) {
        quad.material = raysMat;
        raysMat.uniforms.tSrc.value = mips[1].texture;
        renderer.setRenderTarget(rays);
        renderer.render(quad, cam);
      }
      // up, added onto each larger level
      quad.material = up;
      renderer.autoClear = false;
      for (let i = mips.length - 2; i >= 0; i--) {
        up.uniforms.tSrc.value = mips[i + 1].texture;
        up.uniforms.uTexel.value.set(1 / mips[i + 1].width, 1 / mips[i + 1].height);
        renderer.setRenderTarget(mips[i]);
        renderer.render(quad, cam);
      }
      renderer.autoClear = autoClear;
      // to the screen
      quad.material = final;
      final.uniforms.tScene.value = scene.texture;
      final.uniforms.tBloom.value = mips[0].texture;
      final.uniforms.uTime.value = time;
      renderer.setRenderTarget(null);
      renderer.render(quad, cam);
    },
    dispose() {
      scene.dispose();
      for (const m of mips) m.dispose();
      rays?.dispose();
      raysMat.dispose();
      down.dispose();
      up.dispose();
      final.dispose();
      tri.dispose();
    },
  };
}
