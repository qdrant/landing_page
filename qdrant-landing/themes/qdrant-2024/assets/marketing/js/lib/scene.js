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
 * - starts once the page has loaded, the browser is idle and its frames come steadily (afterLoad), fading in and
 *   easing up to speed from still; or, when it's eager (the kit's SceneCanvas option for a hero's main visual: the
 *   home planet), shows its first frame at once with no fade and holds it until then;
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
  const start = () => mountScene(canvas, paced(scene), { read: readPalette });
  if (!eager) return afterLoad(canvas, start);
  canvas.dataset.eager = '';
  canvas.dataset.live = '';
  return start();
}

/*
 * KIT-PENDING, keep on kit updates: the pacer. The kit's runtime (runLoop, imported unmodified) calls a scene on every
 * animation frame while it's on screen in a visible tab. Every scene here, canvas or shader, draws through a pacer
 * that adds what the runtime doesn't have (the owner asked for these, 2026-12-16):
 *   - the visitor is away: no drawing, and no CSS animation (data-away), while the page is hidden (another tab, a
 *     minimized or covered window) or after two minutes with no input. A window that's visible but not focused (an
 *     app beside it, DevTools) is not away: someone may be reading it, so only the two minutes count there (the
 *     owner, 2026-12-16; it was a second before). A scene slows to a stop over EASE rather than freezing, keeps its
 *     last frame, and gets back up to speed the same way with the first input; a pulse in mid-run finishes it first.
 *     Input: pointer moves and presses, the wheel, scrolling, keys, touches, and coming back to the tab or window.
 *   - frames run late: a scene drops to 30 frames a second while the page's frames come slower than 45 a second, or
 *     while the scene's own drawing takes more than 8ms of a frame, for a second; it goes back to every frame after
 *     5 seconds at 55 or more with its drawing under 4ms. Fast machines keep the full look.
 *   - the clock stops while the scene doesn't draw: the runtime passes the time since the scene started, which keeps
 *     running off screen, in a hidden tab, and while paused here; a scene that eases toward a time-based target then
 *     races to catch up (the Home planet spun several times after the reader scrolled back up, vector-planet.tsx's
 *     yaw, pin bb62f6a; the kit's Studio does it too). A gap between draws over 250ms is taken out of its time.
 *   - the clock starts over when the scene is set up again (a resize, a theme change), as its state does, so the
 *     scene doesn't race from its fresh state to where the time has got to (the same planet, 2026-12-16).
 *   - the start: a scene holds its first frame until the page runs steadily, then eases up to speed from still, as
 *     when the visitor comes back (afterLoad; the owner, 2026-12-17).
 * A frame right after setup (a resize or theme change clears the canvas) always draws, so a paused scene never shows
 * an empty canvas. Remove a part only when the kit's runtime does the same, or the look it protects changes.
 */
const IDLE_MS = 120_000;
let lastInput = performance.now();
const input = () => {
  lastInput = performance.now();
};
for (const type of ['pointermove', 'pointerdown', 'wheel', 'scroll', 'keydown', 'touchstart', 'focus']) {
  addEventListener(type, input, { capture: true, passive: true });
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') input();
});
const hidden = () => document.visibilityState === 'hidden';
const away = () => hidden() || performance.now() - lastInput > IDLE_MS;
// The page's CSS animations (the kit's marquees, beams and pulses) pause with the scenes: scene.css pauses every
// animation under data-away on <html>, checked once a second and whenever the page is hidden or shown.
//
// Except a pulse in mid-run: the kit's pulses run for a moment, then rest for most of their cycle (the compliance
// tile's for 2s of 8, the footer status's for 1s of 6), and one stopped halfway looks broken. So a running pulse is
// marked data-finishing, which scene.css leaves running, until it reaches its rest. The rest is read from the kit's
// keyframes: where they stop changing. Pausing stays with CSS: a pause() from script would make the browser ignore
// animation-play-state from then on, and with it the kit's off-screen pause (data-web-offscreen).
const PULSES = '.web-seal-pulse, .web-status-pulse';
const looks = (keyframe) => {
  const { offset, computedOffset, easing, composite, ...look } = keyframe;
  return JSON.stringify(Object.entries(look).sort());
};
// Milliseconds until a running animation reaches the rest at the end of its cycle; 0 when it's there, or not running.
function untilRest(animation) {
  if (animation.playState !== 'running' || animation.playbackRate !== 1) return 0;
  const { localTime, delay, duration } = animation.effect.getComputedTiming();
  if (animation.effect.getTiming().direction !== 'normal' || !(duration > 0) || localTime < delay) return 0;
  const frames = animation.effect.getKeyframes();
  let rest = frames.length - 1;
  while (rest > 0 && looks(frames[rest - 1]) === looks(frames.at(-1))) rest--;
  const into = (localTime - delay) % duration;
  return Math.max(0, frames[rest].computedOffset * duration - into);
}
const finishing = new Map(); // a pulse marked data-finishing, and the timer that takes the mark off
let wasAway = false;
// Once a page: this file is bundled into more than one script (page-space.js, diagrams.js), each with its own copy.
const WATCHING = Symbol.for('qdrant.scene.away');
function check() {
  const now = away();
  // A hidden page shows nothing, so its pulses stop where they are.
  if (now && !wasAway && !hidden()) {
    for (const pulse of document.querySelectorAll(PULSES)) {
      // subtree: the footer status's pulse runs on its ::after.
      const wait = Math.max(0, ...pulse.getAnimations({ subtree: true }).map(untilRest));
      if (!wait) continue;
      pulse.toggleAttribute('data-finishing', true);
      finishing.set(
        pulse,
        setTimeout(() => {
          pulse.removeAttribute('data-finishing');
          finishing.delete(pulse);
        }, wait),
      );
    }
  } else if (!now && wasAway) {
    for (const [pulse, timer] of finishing) {
      clearTimeout(timer);
      pulse.removeAttribute('data-finishing');
    }
    finishing.clear();
  }
  wasAway = now;
  document.documentElement.toggleAttribute('data-away', now);
}
if (!globalThis[WATCHING]) {
  globalThis[WATCHING] = setInterval(check, 1000);
  document.addEventListener('visibilitychange', check);
}

const GAP = 0.25;
const EASE = 0.6; // seconds a scene takes to slow to a stop when the visitor goes away, and to get back up to speed
function pacer() {
  let time = 0; // the scene's own time, in seconds
  // How fast that time runs: 0 at the start and while the visitor is away, easing up to 1 once the page runs steadily
  // (afterLoad) and the visitor is here, so a scene gets up to speed from still rather than jumping in at full speed.
  let rate = 0;
  let lastFrame = -1;
  let lastDraw = -1;
  let fresh = true; // set up since the last draw: the canvas may be empty
  let held = false; // frames skipped since the last draw while stopped (at the start, or away)
  let interval = 1 / 60; // the page's frame interval, smoothed
  let cost = 0; // this scene's drawing, in ms, smoothed
  let slow = false;
  let since = 0; // when the current late or fine stretch began, in seconds
  return {
    setUp() {
      fresh = true;
      // Set up again (a resize, a theme change): the scene's state starts over, so its clock does too. A scene that
      // eases toward a time-based target would otherwise race from its fresh state to where the time has got to:
      // the Home planet's yaw starts at 0 and chases t * 0.06, several turns after a few minutes on the page
      // (vector-planet.tsx; a docked DevTools opened while scrolled down did it, 2026-12-16).
      if (lastDraw >= 0) time = 0;
    },
    // Calls draw(t) with the scene's own time, or skips the frame.
    frame(t, draw) {
      if (lastFrame >= 0) {
        const dt = t - lastFrame;
        if (dt > 0 && dt < 0.1) interval += (dt - interval) * 0.1;
      }
      lastFrame = t;
      // Before the page runs steadily, a scene draws its first frame (unseen: it fades in later) and holds it.
      const gone = away() || !opening.steady;
      if (!fresh) {
        if (gone && rate === 0) {
          held = true;
          return;
        }
        if (slow && lastDraw >= 0 && t - lastDraw < 1 / 30 - 0.004) return;
      }
      if (lastDraw < 0) time = t;
      else {
        // A gap over GAP (off screen, a hidden tab) or a hold here counts as one frame, so the scene doesn't race on.
        const step = held || t - lastDraw > GAP ? 1 / 60 : t - lastDraw;
        rate = gone ? Math.max(0, rate - step / EASE) : Math.min(1, rate + step / EASE);
        time += step * rate;
      }
      lastDraw = t;
      fresh = false;
      held = false;
      const start = performance.now();
      draw(time);
      cost += (performance.now() - start - cost) * 0.1;
      const late = interval > 1 / 45 || cost > 8;
      const fine = interval < 1 / 55 && cost < 4;
      if (slow ? !fine : !late) since = t;
      else if (t - since > (slow ? 5 : 1)) {
        slow = !slow;
        since = t;
      }
    },
  };
}

function paced(scene) {
  const pace = pacer();
  return {
    ...scene,
    setup(size, palette, canvas) {
      pace.setUp();
      return scene.setup(size, palette, canvas);
    },
    draw(ctx, state, t, pointer, size) {
      pace.frame(t, (time) => scene.draw(ctx, state, time, pointer, size));
    },
  };
}

/*
 * Scenes start once the page has loaded and the browser is idle, so their setup and first frames don't compete with
 * loading the page (they were about half of the Home page's script time during load, 2026-12-16). The kit's
 * runtime, imported unmodified, still decides when a started scene draws: only on screen, in a visible tab.
 *
 * Then they wait for the page to run steadily before they move or show: a scene draws its first frame and holds it
 * (the pacer), and once STEADY page frames in a row have come on time (or after HOLD_MS), every canvas gets data-live,
 * scene.css fades it in, and the scene eases up to speed from still. Started at once, a scene moved for a moment, froze
 * while the browser caught up (setting the scenes up, its first drawing on a fresh GPU canvas, the page's other
 * scripts), then went on (the owner, 2026-12-17; frames 400 to 800ms apart in a cold Chrome). A scene that starts
 * later (scrolled into view) shows at once and only eases in. An eager scene (mountCanvasScene) starts and shows
 * before all this, but holds its first frame too: the page's load is when the browser is busiest.
 *
 * Once a page, like the away watch: this file is bundled into more than one script, and each copy waiting for its own
 * idle moment started the Space stars first and then froze them with the diagrams' setup.
 */
const STEADY = 10;
const LATE = 0.05; // seconds between page frames that count as a stall; a 30 Hz screen is still steady
const HOLD_MS = 3000;
const opening = (globalThis[Symbol.for('qdrant.scene.opening')] ??= (() => {
  const state = { steady: false };
  state.loaded = new Promise((resolve) => {
    const idle = () =>
      'requestIdleCallback' in window ? requestIdleCallback(() => resolve(), { timeout: 1000 }) : setTimeout(resolve, 200);
    if (document.readyState === 'complete') idle();
    else {
      addEventListener('load', idle, { once: true });
      // A slow third-party script holds the load event back; the scenes don't wait more than 4s for it.
      setTimeout(resolve, 4000);
    }
  });
  // Registered first, so it watches the frames from the scenes' own setup on.
  state.ready = state.loaded.then(
    () =>
      new Promise((resolve) => {
        let last = -1;
        let good = 0;
        const tick = (now) => {
          if (state.steady) return;
          good = last >= 0 && now - last < LATE * 1000 ? good + 1 : 0;
          last = now;
          if (good >= STEADY) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        setTimeout(resolve, HOLD_MS);
      }),
  );
  state.ready.then(() => {
    state.steady = true;
  });
  return state;
})());

function afterLoad(canvas, start) {
  let stop = null;
  let cancelled = false;
  opening.loaded.then(() => {
    if (cancelled) return;
    stop = start();
    opening.ready.then(() => {
      if (!cancelled) canvas.dataset.live = '';
    });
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

  const pace = pacer();
  const stop = runLoop(
    canvas,
    {
      animate: true,
      setup(next, palette) {
        pace.setUp();
        size = next;
        gl.viewport(0, 0, canvas.width, canvas.height);
        colors.forEach((key, i) => {
          const [r, g, b] = rgb(palette[key]);
          gl.uniform3f(at(`u_c${i}`), r / 255, g / 255, b / 255);
        });
      },
      frame(t, pointer) {
        pace.frame(t, (time) => drawShader(time, pointer));
      },
    },
    readPalette,
  );
  function drawShader(t, pointer) {
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, t);
    gl.uniform1f(uDpr, size.dpr);
    if (pointer.inside) gl.uniform2f(uPointer, pointer.x * size.dpr, canvas.height - pointer.y * size.dpr);
    else gl.uniform2f(uPointer, -1, -1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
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
