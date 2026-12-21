/**
 * The engine for the marketing canvas and WebGL visuals (the canvas diagrams, the zone globe, the depth haze, the
 * Space pattern).
 *
 * Since the kit bump of 2026-12-03 (kit 6b57322), the canvas runtime itself is the kit's: its diagram system moved
 * SceneCanvas's loop (runLoop, readPalette, rgb, alpha, clear) into the framework-free diagrams/runtime.ts
 * (@qdrant/diagrams, 2026-12-01), with mountScene for pages without React, and web/visuals/scene.tsx now runs on it
 * with the website's palette reader (--web-scene-*). So this file imports that runtime unmodified, as scene.tsx does,
 * and only ports what scene.tsx still keeps inside React components: label, chip, SceneShader (mountShader) and
 * GLSL_NOISE, at the commit pinned in themes/qdrant-2024/package.hugo.json ("qdrant-brand-kit"). Keep those in step
 * when the kit is bumped. The React wrappers (useEffect) become mountCanvasScene() and mountShader(), which a custom
 * element calls from connectedCallback and whose returned cleanup it calls from disconnectedCallback.
 *
 * Every scene:
 * - reads its colors from the --web-scene-* variables in the kit's web.css, so it follows the theme
 *   (read again when data-theme or class changes on <html>, or a family or theme on an element around it);
 * - starts once the page has loaded and the browser is idle (afterLoad), fading in, or at once with no fade when it's
 *   eager (the kit's SceneCanvas option for a hero's main visual: the home planet);
 * - draws only while it's on screen and the tab is visible;
 * - draws one still frame (t = 12s) when the visitor prefers reduced motion;
 * - gets the pointer, relative to the canvas, from the element around it.
 */
import {
  alpha,
  clear,
  mountScene,
  readPalette as readDiagramPalette,
  rgb,
  runLoop,
} from 'qdrant-brand-kit/diagrams/runtime.ts';

export { alpha, clear, rgb, runLoop };

/** The website's palette: the --web-scene-* variables as the element sees them (the kit's scene.tsx readPalette). */
export const readPalette = (el) => readDiagramPalette(el, '--web-scene-');

/** Mono labels in canvas scenes: 12px, the smallest size on the type scale. */
export function label(ctx, p, text, x, y, options = {}) {
  ctx.save();
  ctx.font = `500 12px ${p.mono}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = options.align ?? 'left';
  ctx.globalAlpha = options.opacity ?? 1;
  // backing: a solid rounded box in the surface's color behind the text, so dots and lines drawn under it never run
  // through the letters (every label on a solid background; the kit's scene.tsx, 2026-12-10).
  if (options.backing) {
    const w = ctx.measureText(text).width;
    const left = ctx.textAlign === 'right' ? x - w : ctx.textAlign === 'center' ? x - w / 2 : x;
    ctx.beginPath();
    ctx.roundRect(Math.round(left - 6), Math.round(y - 10), Math.ceil(w + 12), 20, 4);
    ctx.fillStyle = p.surface;
    ctx.fill();
  }
  ctx.fillStyle = options.color ?? p.label;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** A readout chip: mono text in a small hairline box, like an instrument's display. Returns its width. */
export function chip(ctx, p, text, x, y, opacity = 1) {
  ctx.save();
  ctx.font = `500 12px ${p.mono}`;
  const width = Math.ceil(ctx.measureText(text).width) + 16;
  ctx.globalAlpha = opacity;
  ctx.beginPath();
  ctx.roundRect(Math.round(x) + 0.5, Math.round(y - 12) + 0.5, width, 24, 4);
  ctx.fillStyle = alpha(p.surface, 0.9);
  ctx.fill();
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = p.star;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, Math.round(x) + 8, Math.round(y) + 1);
  ctx.restore();
  return width;
}

/**
 * The decorative canvas a scene draws on, filling `host` (which must be positioned; scene.css does it for the
 * qd-* scene elements). Reuses the canvas already there, so a reconnected element keeps its WebGL context.
 */
export function sceneCanvas(host) {
  let canvas = host.querySelector(':scope > canvas.scene-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.className = 'scene-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
  }
  return canvas;
}

/**
 * A 2D canvas scene (the kit's SceneCanvas, which is the runtime's own SceneCanvas with the website's palette reader).
 * scene = { setup(size, palette, canvas) => state, draw(ctx, state, t, pointer, size), animate? }. The canvas gets
 * data-drawn once it has drawn (the runtime's mountScene). eager: it starts at once, not after the page's load, and
 * doesn't fade in (the kit's SceneCanvas eager, for a hero's main visual in view as the page opens; kit PR #130,
 * 2026-12-17: after load the home planet showed seconds late). Returns the cleanup.
 */
export function mountCanvasScene(canvas, scene, { eager = false } = {}) {
  const start = () => mountScene(canvas, pausingClock(scene), { read: readPalette });
  if (!eager) return afterLoad(canvas, start);
  canvas.dataset.eager = '';
  canvas.dataset.live = '';
  return start();
}

/*
 * KIT-PENDING, keep on kit updates: a scene's clock stops while the scene doesn't draw. The kit's runtime passes the
 * time since the scene started, which keeps running while the scene is off screen or the tab is hidden; a scene that
 * eases toward a time-based target then races to catch up on its return (the Home planet spun several times after
 * the reader scrolled back up, vector-planet.tsx's yaw, pin bb62f6a, 2026-12-16; the kit's Studio does it too). Here
 * any gap between frames over 250ms is taken out of the time the scene sees, so it carries on where it stopped.
 * Remove this when the kit's runtime or its scenes stop counting the time they were paused.
 */
const GAP = 0.25;
function pausingClock(scene) {
  let paused = 0;
  let last = -1;
  return {
    ...scene,
    draw(ctx, state, t, pointer, size) {
      if (last >= 0 && t - last > GAP) paused += t - last - 1 / 60;
      last = t;
      scene.draw(ctx, state, t - paused, pointer, size);
    },
  };
}

/*
 * Scenes start once the page has loaded and the browser is idle, so their setup and first frames don't compete with
 * loading the page (they were about half of the Home page's script time during load, 2026-12-16). The kit's
 * runtime, imported unmodified, still decides when a started scene draws: only on screen, in a visible tab. A canvas
 * gets data-live when its scene starts, and scene.css fades it in from there.
 */
const loaded = new Promise((resolve) => {
  const idle = () =>
    'requestIdleCallback' in window ? requestIdleCallback(() => resolve(), { timeout: 1000 }) : setTimeout(resolve, 200);
  if (document.readyState === 'complete') idle();
  else {
    addEventListener('load', idle, { once: true });
    // A slow third-party script holds the load event back; the scenes don't wait more than 4s for it.
    setTimeout(resolve, 4000);
  }
});

function afterLoad(canvas, start) {
  let stop = null;
  let cancelled = false;
  loaded.then(() => {
    if (cancelled) return;
    stop = start();
    canvas.dataset.live = '';
  });
  return () => {
    cancelled = true;
    stop?.();
  };
}

const VERTEX = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }`;

const contexts = new WeakMap();
const loseContext = new WeakMap();

/**
 * A WebGL2 fragment shader (the kit's SceneShader). It gets:
 *   uniform vec2 u_res;      the drawing buffer's size, in device pixels
 *   uniform float u_time;    seconds
 *   uniform vec2 u_pointer;  the pointer in device pixels (y up), or (-1, -1) when it's away
 *   uniform float u_dpr;     device pixels per CSS pixel
 *   uniform vec3 u_c0 ...    the palette colors listed in `colors`, in order
 * Browsers keep about 16 WebGL contexts alive at once, so a shader holds its context only while it's on screen
 * or near it, and gives it back when it scrolls away. Without WebGL2 it draws nothing. Returns the cleanup.
 */
export function mountShader(canvas, fragment, colors) {
  return afterLoad(canvas, () => runShader(canvas, fragment, colors));
}

function runShader(canvas, fragment, colors) {
  let live = null;
  let wanted = false;

  const start = () => {
    if (live || !wanted) return;
    const gl = contexts.get(canvas) ?? canvas.getContext('webgl2', { antialias: false, alpha: false });
    if (!gl) return;
    contexts.set(canvas, gl);
    if (gl.isContextLost()) {
      // It continues on webglcontextrestored.
      try {
        loseContext.get(canvas)?.restoreContext();
      } catch {
        // Lost by the browser, not by us: it can't be restored here.
      }
      return;
    }
    if (!loseContext.has(canvas)) {
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) loseContext.set(canvas, ext);
    }
    live = mount(gl, canvas, fragment, colors);
  };
  const end = () => {
    live?.();
    live = null;
    // Only a context this canvas already has: asking for one here would create it.
    const gl = contexts.get(canvas);
    if (gl && !gl.isContextLost()) loseContext.get(canvas)?.loseContext();
  };
  const lost = (event) => {
    event.preventDefault(); // so the context can be restored later
    live?.();
    live = null;
  };
  const near = new IntersectionObserver(
    ([entry]) => {
      wanted = entry?.isIntersecting ?? false;
      if (wanted) start();
      else end();
    },
    { rootMargin: '200px' },
  );
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', start);
  near.observe(canvas);
  return () => {
    near.disconnect();
    wanted = false;
    end();
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', start);
  };
}

// Compiles the shader into the context and runs it. Returns the cleanup.
function mount(gl, canvas, fragment, colors) {
  const program = link(gl, VERTEX, fragment);
  if (!program) return () => {};
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  // One triangle that covers the screen.
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);
  const at = (name) => gl.getUniformLocation(program, name);
  const uRes = at('u_res');
  const uTime = at('u_time');
  const uPointer = at('u_pointer');
  const uDpr = at('u_dpr');
  let size = { width: 0, height: 0, dpr: 1 };

  const stop = runLoop(
    canvas,
    {
      animate: true,
      setup(next, palette) {
        size = next;
        gl.viewport(0, 0, canvas.width, canvas.height);
        colors.forEach((key, i) => {
          const [r, g, b] = rgb(palette[key]);
          gl.uniform3f(at(`u_c${i}`), r / 255, g / 255, b / 255);
        });
      },
      frame(t, pointer) {
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, t);
        gl.uniform1f(uDpr, size.dpr);
        if (pointer.inside) gl.uniform2f(uPointer, pointer.x * size.dpr, canvas.height - pointer.y * size.dpr);
        else gl.uniform2f(uPointer, -1, -1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
    },
    readPalette,
  );
  return () => {
    stop();
    if (!gl.isContextLost()) {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    }
  };
}

function link(gl, vertex, fragment) {
  const compile = (type, source) => {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

/** GLSL helpers the shaders share: value noise, fbm, and the 4 x 4 Bayer matrix for ordered dithering. */
export const GLSL_NOISE = `
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
float bayer4(vec2 cell) {
  int x = int(mod(cell.x, 4.0)), y = int(mod(cell.y, 4.0));
  int m[16] = int[16](0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5);
  return (float(m[y * 4 + x]) + 0.5) / 16.0;
}
`;
