/**
 * <qd-pixel-drift>: the kit's Pixel drift surface pattern (partials/marketing-26/patterns/pixel-drift.html):
 * dithered hexagons along a 40° gradient, thinning out as they drift, fading out toward the bottom. With the `open`
 * attribute, the kit's open version (pixelDriftOpen, 2026-12-01): the same look without its own fade, for a tile whose
 * text sits above it and which fades the pattern up into that text itself (the bento's checklist tile).
 *
 * The look is the kit's own, imported unmodified: pixelDriftLook and pixelDriftOpen from
 * web/patterns/explorations/pixel-drift.ts (its own module since the kit of 2026-12-15, so it no longer pulls in every
 * exploration the studio shows, and its settings are no longer copied here), drawn by generativePattern
 * (web/patterns/explorations/generative.tsx) and its engine.
 *
 * As in js/diagrams.js, React is the stand-in from js/shims/, so the pattern's Layer returns plain { type, props }
 * and the scene is read out of it, then run on js/lib/scene.js (on screen only, a still frame for reduced motion).
 */
import { generativePattern } from 'qdrant-brand-kit/web/patterns/explorations/generative.tsx';
import { pixelDriftLook, pixelDriftOpen } from 'qdrant-brand-kit/web/patterns/explorations/pixel-drift.ts';
import { mountCanvasScene, sceneCanvas } from './lib/scene.js';

function findScene(node) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) return node.map(findScene).find(Boolean) ?? null;
  if (node.props?.scene) return node.props.scene;
  return findScene(node.props?.children);
}

const scene = findScene(generativePattern(pixelDriftLook).Layer());
// pixelDriftOpen: the same look with fade: false.
const openScene = findScene(pixelDriftOpen.Layer());

class QdPixelDrift extends HTMLElement {
  connectedCallback() {
    const chosen = this.hasAttribute('open') ? openScene : scene;
    if (chosen) this.cleanup = mountCanvasScene(sceneCanvas(this), chosen);
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-pixel-drift')) {
  customElements.define('qd-pixel-drift', QdPixelDrift);
}
