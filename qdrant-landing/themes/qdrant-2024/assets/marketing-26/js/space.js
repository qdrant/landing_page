/**
 * <qd-space>: the kit's Space background pattern (partials/marketing-26/patterns/space.html): a sparse star field of
 * little squares, a few bright ones haloed in the palette's blues and blinking slowly, over a faint, dark blue light
 * at the bottom, with no star under the section's own text, buttons or prompt.
 *
 * Imported unmodified from the pinned kit (qdrant-brand-kit web/patterns/space.tsx). As in js/diagrams.js, React is
 * the stand-in from js/shims/, so the pattern's Layer returns plain { type, props } and the scene is read out of it,
 * then run on js/lib/scene.js, which passes the canvas to the scene so it can find the section's text around it. Its
 * colors come from the element's .web-space variables (web.css), by theme.
 */
import { space } from 'qdrant-brand-kit/web/patterns/space.tsx';
import { mountCanvasScene, sceneCanvas } from './lib/scene.js';

function findScene(node) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) return node.map(findScene).find(Boolean) ?? null;
  if (node.props?.scene) return node.props.scene;
  return findScene(node.props?.children);
}

const scene = findScene(space.Layer());

class QdSpace extends HTMLElement {
  connectedCallback() {
    if (scene) this.cleanup = mountCanvasScene(sceneCanvas(this), scene);
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-space')) {
  customElements.define('qd-space', QdSpace);
}
