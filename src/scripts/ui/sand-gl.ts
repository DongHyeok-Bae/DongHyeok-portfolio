// The sand dissolve for photos (data-sand), as one small WebGL2 program. Loaded on demand by
// ./sand.ts, never on the first paint. No three.js.
//
// One hidden WebGL2 canvas does the drawing for every photo; each photo that is animating gets its
// own 2D canvas laid over the <img> inside its box, and every frame the GL result is copied into it.
// That keeps one WebGL context for the whole page (the 3D world has its own) and keeps the stacking
// of the page untouched (captions and frames stay above or below the photo as before).
//
// The look: the photo forms from golden grains rising from its lower-left corner, with a hot, grainy
// gold seam where sand turns into picture. Loose grains ahead of the seam carry the colour of the
// spot they will land on. Run backwards (t going down) the same picture crumbles back into grains.
import { gsap } from 'gsap';

const VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uTex;
uniform vec2 uSize;     // render size in device px
uniform vec4 uMap;      // box uv -> image uv: scale.xy, offset.zw
uniform float uT;       // 0 = loose sand, 1 = the whole picture
uniform float uSeed;
uniform float uCell;    // grain size in device px
uniform float uContain; // 1 when object-fit: contain (outside the picture stays empty)
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec2 uv = px / uSize;
  float aspect = uSize.x / uSize.y;
  vec2 cell = floor(px / uCell);
  float gh = hash(cell + uSeed);

  // where the picture forms first: lower left, rising, with a dune-like ragged front
  float sweep = uv.x * 0.42 + uv.y * 0.58;
  float field = 0.58 * sweep + 0.34 * fbm(vec2(uv.x * aspect, uv.y) * 3.2 + uSeed) + 0.08 * gh;

  float w = 0.12;
  float t = uT * (1.0 + 2.0 * w) - w;
  float d = field - t;                       // < 0 formed, > 0 still sand
  float formed = 1.0 - smoothstep(-w * 0.35, w * 0.12, d);
  float seam = exp(-pow(d / (w * 0.3), 2.0)) * (0.5 + 0.5 * gh);
  float ahead = step(0.0, d) * smoothstep(w * 2.8, 0.0, d);
  float grain = step(1.0 - 0.6 * ahead, gh) * ahead;

  // grains are displaced from their place, more the further ahead of the seam they are
  vec2 drift = (vec2(hash(cell + 7.1), hash(cell + 3.7)) - 0.5) * max(d, 0.0) * 0.35 + vec2(0.0, max(d, 0.0) * 0.05);
  vec2 iuv = (uv + drift) * uMap.xy + uMap.zw;
  vec4 img = texture(uTex, iuv);
  if (uContain > 0.5 && (iuv.x < 0.0 || iuv.x > 1.0 || iuv.y < 0.0 || iuv.y > 1.0)) img = vec4(0.0);

  vec3 gold = mix(vec3(1.0, 0.651, 0.169), vec3(1.0, 0.957, 0.784), gh);
  vec3 col = img.rgb * formed;
  float alpha = img.a * formed;
  float g = grain * (1.0 - formed);
  col += mix(img.rgb, gold, 0.6) * g;
  alpha += g * 0.95;
  col += gold * seam * 0.95;
  alpha = max(alpha, seam * 0.9);
  col = min(col, vec3(1.0));
  alpha = clamp(max(alpha, max(col.r, max(col.g, col.b))), 0.0, 1.0);
  outColor = vec4(col, alpha);
}`;

interface Entry {
  img: HTMLImageElement;
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: WebGLTexture | null;
  w: number;
  h: number;
  map: [number, number, number, number];
  contain: boolean;
  seed: number;
  state: { t: number };
  tween: gsap.core.Tween | null;
}

export interface SandGL {
  /** Animate the photo of `el` from its present state to `to` (0..1). Resolves when it got there. */
  play(el: HTMLElement, img: HTMLImageElement, to: number, duration: number): Promise<void>;
  /** True while `el` is covered by its sand canvas (not fully formed). */
  busy(el: HTMLElement): boolean;
  /** Drop the sand canvas of a photo that is not animating (far off screen): the plain photo returns. */
  release(el: HTMLElement): void;
  /** The context is gone (lost GPU): callers fall back to plain fades. */
  readonly dead: boolean;
}

export function createSandGL(): SandGL | null {
  const glCanvas = document.createElement('canvas');
  const gl = glCanvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
    return sh;
  };
  let program: WebGLProgram;
  try {
    program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'link');
  } catch (error) {
    console.warn('[sand] shader unavailable:', error);
    return null;
  }
  gl.useProgram(program);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const u = {
    tex: gl.getUniformLocation(program, 'uTex'),
    size: gl.getUniformLocation(program, 'uSize'),
    map: gl.getUniformLocation(program, 'uMap'),
    t: gl.getUniformLocation(program, 'uT'),
    seed: gl.getUniformLocation(program, 'uSeed'),
    cell: gl.getUniformLocation(program, 'uCell'),
    contain: gl.getUniformLocation(program, 'uContain'),
  };
  gl.uniform1i(u.tex, 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.clearColor(0, 0, 0, 0);

  let dead = false;
  glCanvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    dead = true;
    for (const [el, entry] of entries) finish(el, entry);
  });

  const entries = new Map<HTMLElement, Entry>();
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const MAX_SIDE = 1800;

  function layout(entry: Entry) {
    const { img, host } = entry;
    const ir = img.getBoundingClientRect();
    const hr = host.getBoundingClientRect();
    const cssW = Math.max(1, ir.width);
    const cssH = Math.max(1, ir.height);
    const scale = Math.min(dpr, MAX_SIDE / Math.max(cssW, cssH));
    entry.w = Math.max(1, Math.round(cssW * scale));
    entry.h = Math.max(1, Math.round(cssH * scale));
    const c = entry.canvas;
    c.width = entry.w;
    c.height = entry.h;
    c.style.cssText = `position:absolute;left:${ir.left - hr.left - host.clientLeft}px;top:${ir.top - hr.top - host.clientTop}px;width:${cssW}px;height:${cssH}px;pointer-events:none;z-index:1`;
    // object-fit → which part of the image the box shows
    const fit = getComputedStyle(img).objectFit;
    const nw = img.naturalWidth || cssW;
    const nh = img.naturalHeight || cssH;
    entry.contain = fit === 'contain';
    if (fit === 'cover' || fit === 'contain') {
      const s = fit === 'cover' ? Math.max(cssW / nw, cssH / nh) : Math.min(cssW / nw, cssH / nh);
      const sx = cssW / (nw * s);
      const sy = cssH / (nh * s);
      entry.map = [sx, sy, (1 - sx) / 2, (1 - sy) / 2];
    } else {
      entry.map = [1, 1, 0, 0];
    }
  }

  function upload(entry: Entry) {
    if (entry.tex) return;
    // A lazy image that has not loaded (or failed) has no pixels: texImage2D would log
    // 'INVALID_VALUE: texImage2D: invalid image' and draw nothing. Refuse; the caller shows the <img>.
    if (!entry.img.complete || !entry.img.naturalWidth) throw new Error('image not ready');
    const tex = gl!.createTexture();
    gl!.bindTexture(gl!.TEXTURE_2D, tex);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
    gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, entry.img);
    entry.tex = tex;
  }

  function render(entry: Entry) {
    if (dead) return;
    const { w, h } = entry;
    if (glCanvas.width < w) glCanvas.width = w;
    if (glCanvas.height < h) glCanvas.height = h;
    gl!.viewport(0, 0, w, h);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, entry.tex);
    gl!.uniform2f(u.size, w, h);
    gl!.uniform4f(u.map, ...entry.map);
    gl!.uniform1f(u.t, entry.state.t);
    gl!.uniform1f(u.seed, entry.seed);
    gl!.uniform1f(u.cell, Math.max(2, Math.round(2.6 * dpr)));
    gl!.uniform1f(u.contain, entry.contain ? 1 : 0);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    // the viewport sits at the bottom-left of the GL canvas
    entry.ctx.clearRect(0, 0, w, h);
    entry.ctx.drawImage(glCanvas, 0, glCanvas.height - h, w, h, 0, 0, w, h);
  }

  function finish(el: HTMLElement, entry: Entry) {
    entry.tween?.kill();
    entry.canvas.remove();
    if (entry.tex) gl!.deleteTexture(entry.tex);
    entry.tex = null;
    entries.delete(el);
    el.setAttribute('data-sanded', '');
  }

  function play(el: HTMLElement, img: HTMLImageElement, to: number, duration: number) {
    if (dead) {
      el.setAttribute('data-sanded', '');
      return Promise.resolve();
    }
    let entry = entries.get(el);
    if (!entry) {
      const canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.className = 'sand-canvas';
      const host = (img.closest('[data-sand]') === img ? img.parentElement : el) as HTMLElement;
      if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
      entry = {
        img,
        host,
        canvas,
        ctx: canvas.getContext('2d')!,
        tex: null,
        w: 1,
        h: 1,
        map: [1, 1, 0, 0],
        contain: false,
        seed: Math.random() * 100,
        // a photo already showing starts whole; one never shown starts as loose sand
        state: { t: el.hasAttribute('data-sanded') ? 1 : 0 },
        tween: null,
      };
      entries.set(el, entry);
      layout(entry);
      try {
        upload(entry);
      } catch (error) {
        console.warn('[sand] texture failed:', error);
        finish(el, entry);
        return Promise.resolve();
      }
      render(entry);
      host.appendChild(canvas);
      // the canvas now shows exactly what the <img> showed: hide the <img> underneath
      el.removeAttribute('data-sanded');
    }
    const e = entry;
    e.tween?.kill();
    if (!e.tex) {
      try {
        upload(e);
      } catch {
        finish(el, e);
        return Promise.resolve();
      }
    }
    return new Promise<void>((resolve) => {
      e.tween = gsap.to(e.state, {
        t: to,
        duration,
        ease: to > e.state.t ? 'power2.inOut' : 'power2.in',
        onUpdate: () => render(e),
        onComplete: () => {
          e.tween = null;
          if (to >= 1) finish(el, e);
          else if (e.tex) {
            // the 2D canvas holds the last frame; the GPU copy of the photo is not needed meanwhile
            gl!.deleteTexture(e.tex);
            e.tex = null;
          }
          resolve();
        },
        onInterrupt: () => resolve(),
      });
    });
  }

  return {
    play,
    busy: (el) => entries.has(el),
    release: (el) => {
      const entry = entries.get(el);
      if (entry && !entry.tween) finish(el, entry);
    },
    get dead() {
      return dead;
    },
  };
}
