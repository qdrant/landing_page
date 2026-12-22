/**
 * One dustCursor for the whole page. The kit's dust layers and its cursor frame share their state through dustCursor
 * (web/patterns/explorations/dust.ts): when a layer last picked a vector, which one, and whether the frame is over a
 * button. Each of our script bundles that imports dust.ts gets its own copy of that object, so a vector picked in one
 * bundle (the home planet's ring, js/diagrams.js) wouldn't reach the frame in another (js/page-space.js). Every bundle
 * that imports dust.ts passes its copy here: the first one becomes the page's, and the others read and write it.
 */
export function shareDustCursor(local) {
  const shared = (globalThis.qdrantDustCursor ??= local);
  if (shared === local) return;
  for (const key of ['spider', 'paused', 'vector', 'wake']) {
    Object.defineProperty(local, key, {
      get: () => shared[key],
      set: (value) => {
        shared[key] = value;
      },
    });
  }
}
