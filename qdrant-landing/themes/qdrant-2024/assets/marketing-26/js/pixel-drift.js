/**
 * <qd-pixel-drift>: the kit's Pixel drift surface pattern (partials/marketing-26/patterns/pixel-drift.html):
 * dithered hexagons along a 40° gradient, thinning out as they drift, fading out toward the bottom.
 *
 * The look is drawn by the kit's own code, imported unmodified: generativePattern
 * (qdrant-brand-kit web/patterns/explorations/generative.tsx) and its engine. Only the look's settings are copied,
 * from the "pixel-drift" entry in web/patterns/explorations/index.ts, because that file pulls in every exploration
 * the studio shows. Keep PARAMS in step with it when the kit is bumped.
 *
 * As in js/diagrams.js, React is the stand-in from js/shims/, so the pattern's Layer returns plain { type, props }
 * and the scene is read out of it, then run on js/lib/scene.js (on screen only, a still frame for reduced motion).
 */
import { generativePattern } from 'qdrant-brand-kit/web/patterns/explorations/generative.tsx';
import { mountCanvasScene, sceneCanvas } from './lib/scene.js';

// qdrant-brand-kit web/patterns/explorations/index.ts, id "pixel-drift".
const PARAMS = {
  layout: 'grid',
  cell: 10,
  shape: 'gradient',
  rotation: 40,
  size: 1,
  shaping: 'fill',
  softness: 1.2,
  noiseAmount: 0.45,
  blend: 'add',
  noiseScale: 4,
  octaves: 2,
  warp: 0,
  element: 'hexagon',
  orientation: 'fixed',
  elementRotation: 30,
  scale: 0.7,
  sizeByValue: false,
  density: 'stochastic',
  threshold: 0,
  seed: 7,
};

function findScene(node) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) return node.map(findScene).find(Boolean) ?? null;
  if (node.props?.scene) return node.props.scene;
  return findScene(node.props?.children);
}

const scene = findScene(generativePattern({ id: 'pixel-drift', name: 'Pixel drift', kind: 'surface', params: PARAMS }).Layer());

class QdPixelDrift extends HTMLElement {
  connectedCallback() {
    if (scene) this.cleanup = mountCanvasScene(sceneCanvas(this), scene);
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-pixel-drift')) {
  customElements.define('qd-pixel-drift', QdPixelDrift);
}
