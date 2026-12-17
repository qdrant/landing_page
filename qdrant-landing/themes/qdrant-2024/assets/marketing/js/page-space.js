/**
 * The page's space (the kit's Page, web/lib/page.tsx, since 2026-12-14: the home's design on every page), on every
 * marketing page:
 *
 * - <qd-stars>: a very sparse field of stars behind the page, showing only over the sections marked data-web-stars (the
 *   hero or page header, the closing call to action and the footer) and thinning out between them
 *   (web/visuals/dust-stars.tsx).
 * - The cursor frame: the pointer in a 20px frame of the tray's material, growing to wrap anything clickable, with a
 *   picked vector's label beside it (web/visuals/dust-cursor.tsx). Decorative: aria-hidden, no pointer events. Only for
 *   a mouse or trackpad with room for it: a device that hovers with a fine pointer, at least 640px wide (the kit, design
 *   lead, 2026-12-16), so a tap or a scroll on a phone never leaves a frame behind. It draws only while something
 *   changes: it sleeps once it has reached the pointer or faded out, and the pointer, a scroll or a picked vector wakes
 *   it.
 * - <qd-dust pattern="...">: a section's dust pattern, a layer behind its content: the vector flows in dust behind the
 *   product pages' heroes (web/patterns/explorations/vector-flow.tsx, flow-<shape>-dust) and the dust planet
 *   (web/patterns/dust-planet.tsx, dust-planet and dust-planet-side; the closing call to action's graphic).
 *
 * The stars and the dust patterns are the kit's own modules, imported unmodified: React is the stand-in from js/shims/,
 * so a component called as a function returns plain { type, props }, its scene is read out of that, and its effects
 * (the pointer handling, the zones that keep dust off the text) are collected with withHooks() and run on our element,
 * then the scene runs on js/lib/scene.js. They share one module, so the dust layers and the cursor frame share the
 * kit's dustCursor (patterns/explorations/dust.ts): the frame shows the vector a dust layer has picked. The home planet's
 * ring (diagrams.js) picks vectors too, from another bundle: lib/dust-cursor.js gives the page one dustCursor.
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

shareDustCursor(dustCursor);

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

// Only with a mouse or trackpad and room for it: a device that hovers with a fine pointer, at least 640px wide.
const FINE_POINTER = '(hover: hover) and (pointer: fine) and (min-width: 640px)';

// Mounts the frame on `root` and returns its cleanup.
function cursorFrame(root) {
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
  let last = performance.now();
  let raf = 0;
  const wake = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const moved = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    const own = e.target instanceof Element && !!e.target.closest('[data-dust-pointer="off"]');
    // What the kit renders in a portal, outside its page (the navbar's panels and phone menu), is outside ours too.
    const outside = e.target instanceof Element && !!e.target.closest('[data-web-outside]');
    pointer.on = e.target instanceof Node && root.contains(e.target) && !own && !outside;
    const hit = e.target instanceof Element && !outside ? e.target.closest(CLICKABLE) : null;
    // A link stretched over its card (data-stretched) opens the whole card, so the frame wraps the card, as it does a
    // card that is a link (the kit, 2026-12-15).
    // KIT-PENDING, keep on kit updates: a field drawn around its input (an icon beside it, the border on the wrapper,
    // data-field) is wrapped whole, not the bare input inside it. The kit's dust-cursor.tsx wraps the input alone, so
    // its frame sits inside the field's border (pin bb62f6a, 2026-12-16; the owner asked for this fix). When porting a
    // newer dust-cursor.tsx, keep these lines and the data-field markers, even where the kit's code differs here.
    // Remove them only when the kit wraps the whole field itself, or the cursor frame's or the fields' look changes
    // so that this no longer applies.
    const field = hit?.matches('input, select, textarea') ? hit.closest('[data-field]') : null;
    const found = field ?? (hit?.matches('[data-stretched]') ? (hit.closest('.web-plate-link') ?? hit) : hit);
    const target = found && root.contains(found) && !found.closest("[aria-hidden='true']") ? found : null;
    button = own ? null : target;
    dustCursor.paused = !!target || own;
    wake();
  };
  const left = () => {
    pointer.on = false;
    button = null;
    dustCursor.paused = false;
    wake();
  };
  addEventListener('pointermove', moved, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  document.documentElement.addEventListener('pointerleave', left);
  dustCursor.wake = wake;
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
    // Around something clickable it keeps following it (it can move as the page scrolls or the element changes size).
    const settled =
      !button &&
      !spider &&
      Math.abs(target.x - now.x) < 0.05 &&
      Math.abs(target.y - now.y) < 0.05 &&
      Math.abs(target.w - now.w) < 0.05 &&
      Math.abs(target.h - now.h) < 0.05 &&
      Math.abs(target.r - now.r) < 0.05 &&
      Math.abs((show ? 1 : 0) - now.o) < 0.005;
    raf = settled ? 0 : requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    raf = 0;
    removeEventListener('pointermove', moved);
    removeEventListener('scroll', wake);
    document.documentElement.removeEventListener('pointerleave', left);
    if (dustCursor.wake === wake) dustCursor.wake = undefined;
    dustCursor.paused = false;
    frame.remove();
    label.remove();
  };
}

const root = document.querySelector('[data-web-page]');
if (root) {
  // Mounted while the device and the width allow it, and taken down when they stop (a window narrowed under 640px).
  const query = matchMedia(FINE_POINTER);
  let unmount = null;
  const sync = () => {
    if (query.matches && !unmount) unmount = cursorFrame(root);
    else if (!query.matches && unmount) {
      unmount();
      unmount = null;
    }
  };
  sync();
  query.addEventListener('change', sync);
}
