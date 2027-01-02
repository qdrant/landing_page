/**
 * <qd-dust-404 code="404">: the 404 page's code drawn in dust, with a small ship that follows the pointer and parts
 * the dust; with no pointer it flies a figure of eight through the code (sections/not-found.html). It fills its
 * parent, which the section sizes and positions.
 *
 * The drawing is the kit's own, imported unmodified: Dust404 from web/visuals/dust-404.tsx. As in js/page-space.js,
 * React is the stand-in from js/shims/, so Dust404 called as a function returns plain { type, props }; its scene is
 * read out of the SceneCanvas it ends in and runs on js/lib/scene.js (on screen only, in a visible tab). With reduced
 * motion the scene itself draws the code still and parks the ship beside it. The markup around the canvas (the box,
 * its shape, the hint under it) is the section's own, ported from the same file.
 *
 * Its own bundle, which only the 404 page loads, so no other page carries the drawing.
 */
// KIT-PENDING: from kit PR #125 until the pin includes it: the kit's main doesn't have the 404's dust (js/kit-pending/).
import { Dust404 } from './kit-pending/dust-404.tsx';
import { SceneCanvas } from 'qdrant-brand-kit/web/visuals/scene.tsx';
import { mountCanvasScene, sceneCanvas } from './lib/scene.js';

// The scene in a { type, props } tree: the props.scene of the SceneCanvas it ends in.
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
  return findScene(node.props?.children);
}

class QdDust404 extends HTMLElement {
  connectedCallback() {
    const scene = findScene(Dust404({ code: this.getAttribute('code') || '404' }));
    if (scene) this.cleanup = mountCanvasScene(sceneCanvas(this), scene);
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-dust-404')) customElements.define('qd-dust-404', QdDust404);
