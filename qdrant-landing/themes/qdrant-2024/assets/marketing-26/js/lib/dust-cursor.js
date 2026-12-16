/**
 * One dustCursor for the whole page.
 *
 * The kit's dust layers hand the vector they pick to the page's cursor frame through dustCursor, a module-level object
 * in web/patterns/explorations/dust.ts: a layer writes { spider, vector, paused }, the frame reads them. In the kit
 * every layer shares the one module. Here each script is its own bundle (scripts.html builds each with js.Build), so
 * page-space.js (the frame and the hero dust) and diagrams.js (the home's vector planet) each get their own copy, and
 * the planet's pick never reached the frame: no vector beside the pointer on the planet's ring.
 *
 * Every bundle that imports dust.ts calls this once: the first copy becomes the page's, kept on globalThis, and the
 * others read and write through to it.
 */
import { dustCursor } from 'qdrant-brand-kit/web/patterns/explorations/dust.ts';

const KEY = Symbol.for('qdrant.marketing-26.dustCursor');

export function shareDustCursor() {
  const shared = (globalThis[KEY] ??= dustCursor);
  if (shared === dustCursor) return;
  for (const key of Object.keys(dustCursor)) {
    Object.defineProperty(dustCursor, key, {
      get: () => shared[key],
      set: (value) => {
        shared[key] = value;
      },
    });
  }
}
