// Post chain: the scene is drawn in linear light to a half-float target, bright
// parts are spread by a small down/up blur pyramid (bloom), then one pass maps
// the result to the display with a vignette and a little grain against banding.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Camera,
  HalfFloatType,
  LinearFilter,
  Mesh,
  NoBlending,
  ShaderMaterial,
  Vector2,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import { FS_VERT, NOISE_GLSL } from './glsl';

export function createPost(renderer: WebGLRenderer, levels: number, msaa: number) {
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

  const mk = (fragmentShader: string, uniforms: Record<string, { value: unknown }>, additive = false) =>
    new ShaderMaterial({
      uniforms,
      vertexShader: FS_VERT,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      blending: additive ? AdditiveBlending : NoBlending,
      transparent: additive,
    });

  const down = mk(
    /* glsl */ `
    uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst;
    varying vec2 vUv;
    vec3 pre(vec3 c){
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      return c*mix(1.0, 0.02 + 0.95*smoothstep(0.18, 1.3, l), uFirst);
    }
    void main(){
      vec3 c = pre(texture2D(tSrc, vUv).rgb)*4.0;
      c += pre(texture2D(tSrc, vUv + uTexel).rgb);
      c += pre(texture2D(tSrc, vUv - uTexel).rgb);
      c += pre(texture2D(tSrc, vUv + vec2(uTexel.x, -uTexel.y)).rgb);
      c += pre(texture2D(tSrc, vUv + vec2(-uTexel.x, uTexel.y)).rgb);
      gl_FragColor = vec4(clamp(c/8.0, vec3(0.0), vec3(24.0)), 1.0);   // also stops a stray bad pixel from blooming
    }`,
    { tSrc: { value: null }, uTexel: { value: new Vector2() }, uFirst: { value: 0 } },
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
      gl_FragColor = vec4(c/12.0*0.78, 1.0);
    }`,
    { tSrc: { value: null }, uTexel: { value: new Vector2() } },
    true,
  );
  const final = mk(
    /* glsl */ `
    ${NOISE_GLSL}
    uniform sampler2D tScene; uniform sampler2D tBloom; uniform float uTime;
    varying vec2 vUv;
    void main(){
      vec3 c = max(texture2D(tScene, vUv).rgb, vec3(0.0));
      c += texture2D(tBloom, vUv).rgb*0.85;
      vec2 q = vUv - 0.5;
      c *= 1.0 - dot(q, q)*0.75;                       // vignette
      // filmic curve: a soft shoulder for the river and the star, a gentle toe for the night
      c = 1.0 - exp(-c*1.35);
      c = pow(c, vec3(1.0/2.2));
      c = mix(c, c*c*(3.0 - 2.0*c), 0.32);
      // grade: shadows lean to the night blue, lights stay clean
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(c, c*vec3(0.90, 0.97, 1.10), (1.0 - l)*(1.0 - l)*0.55);
      c += (hash21(gl_FragCoord.xy + fract(uTime)*61.0) - 0.5)*(1.6/255.0);
      gl_FragColor = vec4(c, 1.0);
    }`,
    { tScene: { value: null }, tBloom: { value: null }, uTime: { value: 0 } },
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
      down.dispose();
      up.dispose();
      final.dispose();
      tri.dispose();
    },
  };
}
