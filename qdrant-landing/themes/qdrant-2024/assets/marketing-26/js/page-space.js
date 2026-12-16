/**
 * The page's space (the kit's Page, web/lib/page.tsx, since 2026-12-14: the home's design on every page), on every
 * marketing-26 page:
 *
 * - <qd-stars>: a very sparse field of stars behind the page, showing only over the sections marked data-web-stars (the
 *   hero or page header, the closing call to action and the footer) and thinning out between them
 *   (web/visuals/dust-stars.tsx).
 * - The cursor frame: the pointer in a 20px frame of the tray's material, growing to wrap anything clickable, with a
 *   picked vector's label beside it (web/visuals/dust-cursor.tsx). Decorative: aria-hidden, no pointer events.
 * - <qd-dust pattern="...">: a section's dust pattern, a layer behind its content: the vector flows in dust behind the
 *   product pages' heroes (web/patterns/explorations/vector-flow.tsx, flow-<shape>-dust) and the dust planet
 *   (web/patterns/dust-planet.tsx, dust-planet and dust-planet-side; the closing call to action's graphic).
 *
 * The stars and the dust patterns are the kit's own modules, imported unmodified: React is the stand-in from js/shims/,
 * so a component called as a function returns plain { type, props }, its scene is read out of that, and its effects
 * (the pointer handling, the zones that keep dust off the text) are collected with withHooks() and run on our element,
 * then the scene runs on js/lib/scene.js. They share one module, so the dust layers and the cursor frame share the
 * kit's dustCursor (patterns/explorations/dust.ts): the frame shows the vector a dust layer has picked. Other bundles
 * that pick vectors (diagrams.js, the home's planet) share it through lib/dust-cursor.js.
 *
 * The cursor frame is ported by hand from dust-cursor.tsx at the pinned kit (keep it in step on a kit bump), with the
 * picked vector written in as the kit's ScrambleText does (web/lib/scramble-text.tsx).
 */
import { withHooks } from 'react';
import { DustStars } from 'qdrant-brand-kit/web/visuals/dust-stars.tsx';
import { vectorFlows } from 'qdrant-brand-kit/web/patterns/explorations/vector-flow.tsx';
import { dustPlanet, dustPlanetSide } from 'qdrant-brand-kit/web/patterns/dust-planet.tsx';
import { dustCursor } from 'qdrant-brand-kit/web/patterns/explorations/dust.ts';
import { SceneCanvas } from 'qdrant-brand-kit/web/visuals/scene.tsx';
import { mountCanvasScene, sceneCanvas } from './lib/scene.js';
import { shareDustCursor } from './lib/dust-cursor.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// The scene in a { type, props } tree: the props.scene of the SceneCanvas it ends in. Components on the way are called
// (inside withHooks, so their refs and effects are recorded), except SceneCanvas itself, which js/lib/scene.js replaces.
function findScene(node) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const hit = findScene(child);
      if (hit) return hit;
    }
    return null;
  }
  if (node.type === SceneCanvas) return node.props.scene;
  if (typeof node.type === 'function') return findScene(node.type(node.props ?? {}));
  return findScene(node.props?.children);
}

/**
 * Mounts a kit component on `host`: calls it with its hooks recorded, points its refs at `host`, draws its scene on a
 * canvas in `host`, and runs its effects. Returns the cleanup.
 */
function mountKit(host, render) {
  const { element: scene, refs, effects } = withHooks(() => findScene(render()));
  if (!scene) return () => {};
  for (const ref of refs) if (ref.current == null) ref.current = host;
  const stopScene = mountCanvasScene(sceneCanvas(host), scene);
  const cleanups = effects.map((effect) => effect()).filter((fn) => typeof fn === 'function');
  return () => {
    stopScene?.();
    cleanups.forEach((fn) => fn());
  };
}

class QdStars extends HTMLElement {
  connectedCallback() {
    this.cleanup = mountKit(this, () => DustStars({}));
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

shareDustCursor();

// The dust patterns by the kit's ids.
const patterns = new Map([...vectorFlows, dustPlanet, dustPlanetSide].map((p) => [p.id, p]));

class QdDust extends HTMLElement {
  connectedCallback() {
    const pattern = patterns.get(this.getAttribute('pattern'));
    if (!pattern) return;
    this.cleanup = mountKit(this, () => pattern.Layer({}));
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-stars')) customElements.define('qd-stars', QdStars);
if (!customElements.get('qd-dust')) customElements.define('qd-dust', QdDust);

// ---- The cursor frame (web/visuals/dust-cursor.tsx) ------------------------------------------------------------------

const SIZE = 20;
const RADIUS = 4;
// The tray's band and line: 4px inside its 1px line.
const BAND = 4 + 1;
const CLICKABLE =
  'a[href], button, [role="button"], [role="tab"], [role="link"], input, select, textarea, summary, label[for]';

// ScrambleText: for 450ms the letters and digits show random ones, settling left to right.
const SCRAMBLE_MS = 450;
const SCRAMBLE_CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';
function scramble(el, text) {
  cancelAnimationFrame(el.scramble ?? 0);
  if (still() || !el.textContent) {
    el.textContent = text;
    return;
  }
  const start = performance.now();
  let last = 0;
  const tick = (now) => {
    const k = (now - start) / SCRAMBLE_MS;
    if (k >= 1) {
      el.textContent = text;
      return;
    }
    if (now - last > 33) {
      last = now;
      const settled = Math.floor(k * text.length);
      el.textContent = Array.from(text, (ch, i) =>
        i < settled || !/[a-z0-9]/i.test(ch) ? ch : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
      ).join('');
    }
    el.scramble = requestAnimationFrame(tick);
  };
  el.scramble = requestAnimationFrame(tick);
}

function cursorFrame(root) {
  // Only for a mouse or pen: a touch screen has no pointer to follow.
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const frame = document.createElement('div');
  frame.className = 'web-tray web-cursor-frame page-cursor';
  frame.setAttribute('aria-hidden', 'true');
  frame.dataset.web = '';
  const label = document.createElement('div');
  label.className = 'page-cursor-label';
  label.setAttribute('aria-hidden', 'true');
  root.append(frame, label);

  const pointer = { x: -100, y: -100, on: false };
  let button = null;
  let vector = '';
  const now = { x: -100, y: -100, w: SIZE, h: SIZE, r: RADIUS, o: 0 };
  addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      const own = e.target instanceof Element && !!e.target.closest('[data-dust-pointer="off"]');
      // What the kit renders in a portal, outside its page (the navbar's panels and phone menu), is outside ours too.
      const outside = e.target instanceof Element && !!e.target.closest('[data-web-outside]');
      pointer.on = e.target instanceof Node && root.contains(e.target) && !own && !outside;
      const found = e.target instanceof Element && !outside ? e.target.closest(CLICKABLE) : null;
      const target = found && root.contains(found) && !found.closest("[aria-hidden='true']") ? found : null;
      button = own ? null : target;
      dustCursor.paused = !!target || own;
    },
    { passive: true }
  );
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.on = false;
    button = null;
    dustCursor.paused = false;
  });
  let last = performance.now();
  const tick = (t) => {
    const dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    const reduced = still();
    const k = reduced ? 1 : 1 - Math.exp(-dt * 16);
    const spider = pointer.on && t - dustCursor.spider < 120;
    let target;
    if (button && button.isConnected) {
      const b = button.getBoundingClientRect();
      const r = parseFloat(getComputedStyle(button).borderTopLeftRadius) || 0;
      target = { x: b.left - BAND, y: b.top - BAND, w: b.width + BAND * 2, h: b.height + BAND * 2, r: r + 4 };
    } else target = { x: pointer.x - SIZE / 2, y: pointer.y - SIZE / 2, w: SIZE, h: SIZE, r: RADIUS };
    const show = !!button || pointer.on;
    const ease = now.o < 0.02 ? 1 : k;
    now.x += (target.x - now.x) * ease;
    now.y += (target.y - now.y) * ease;
    now.w += (target.w - now.w) * ease;
    now.h += (target.h - now.h) * ease;
    now.r += (target.r - now.r) * ease;
    now.o += ((show ? 1 : 0) - now.o) * (reduced ? 1 : 1 - Math.exp(-dt * 10));
    frame.style.transform = `translate(${now.x}px, ${now.y}px)`;
    frame.style.width = `${now.w}px`;
    frame.style.height = `${now.h}px`;
    frame.style.borderRadius = `${now.r}px`;
    frame.style.opacity = `${now.o}`;
    label.style.transform = `translate(${now.x + now.w + 8}px, ${now.y + now.h / 2}px) translateY(-50%)`;
    label.style.opacity = `${button || !spider ? 0 : now.o}`;
    if (spider && !button && dustCursor.vector && dustCursor.vector !== vector) {
      vector = dustCursor.vector;
      scramble(label, vector);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const root = document.querySelector('[data-web-page]');
if (root) cursorFrame(root);
