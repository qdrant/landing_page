/**
 * <qd-diagram-stage name="..." active="0" [follow]>: the kit's stages (qdrant-brand-kit
 * web/visuals/diagrams/search-stage.tsx and deploy-stage.tsx), imported unmodified. A stage is one canvas scene that
 * stays mounted and takes a mode, the active tab of the feature tabs beside it (FeatureTabs' `stage`), and moves
 * from one mode's frame to the next itself.
 *
 * Each kit component keeps its scene and its setMode in a state (React.useState) and calls setMode from an effect.
 * Through the React stand-in (js/shims/react.js) the component is called as a function inside withHooks(), which
 * hands back that state, so this element draws the scene (js/lib/scene.js) and calls setMode itself:
 *   - active: the mode it shows first (default 0);
 *   - follow: it listens to the <qd-tabs> around it (js/tabs.js, the qd-tabs-select event) and shows mode
 *     active + the selected tab's index, starting on the tab already selected when the tabs started first.
 * Its label (role img) is the kit's, for the mode shown. The deploy stage's Console RAM chart, laid over the canvas on
 * its metrics tab in the kit, is left out (a product screen; js/shims/product-stub.js renders nothing).
 *
 * A separate module from js/diagrams.js, so the stages' code loads only on the pages that show one.
 * Partial: partials/marketing-26/visuals/diagram.html (diagram: search-stage or deploy-stage).
 */
import { withHooks } from 'react';
import { SceneCanvas } from 'qdrant-brand-kit/web/visuals/scene.tsx';
import { SearchStage } from 'qdrant-brand-kit/web/visuals/diagrams/search-stage.tsx';
import { DeployStage } from 'qdrant-brand-kit/web/visuals/diagrams/deploy-stage.tsx';
import { mountCanvasScene, sceneCanvas } from './lib/scene.js';

const stages = { 'search-stage': SearchStage, 'deploy-stage': DeployStage };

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

class QdDiagramStage extends HTMLElement {
  connectedCallback() {
    const name = this.getAttribute('name');
    const Stage = stages[name];
    if (!Stage) {
      console.warn(`qd-diagram-stage: no kit stage named "${name}"`);
      return;
    }
    const base = Number(this.getAttribute('active') ?? 0);
    const { element, states } = withHooks(() => Stage({ active: base }));
    const setMode = states.find((s) => s && typeof s.setMode === 'function')?.setMode;
    const scene = withHooks(() => findScene(element)).element;
    if (!scene || !setMode) {
      console.warn(`qd-diagram-stage: "${name}" has no scene`);
      return;
    }
    // The kit's wrapper may set scene variables (the deploy stage's teal accent).
    for (const [key, value] of Object.entries(element?.props?.style ?? {})) this.style.setProperty(key, value);
    this.setAttribute('role', 'img');
    const show = (mode) => {
      setMode(mode);
      const label = Stage({ active: mode })?.props?.['aria-label'];
      if (label) this.setAttribute('aria-label', label);
    };
    // The tabs may have picked a tab already, before this module loaded and missed their event (a link to a tab,
    // #multivectors, selects it as the tabs start): start on the tab they show.
    const tabs = this.hasAttribute('follow') ? this.closest('qd-tabs') : null;
    show(base + (Number.isInteger(tabs?.index) ? tabs.index : 0));
    this.cleanup = mountCanvasScene(sceneCanvas(this), scene);

    if (tabs) {
      const onSelect = (event) => show(base + event.detail.index);
      tabs.addEventListener('qd-tabs-select', onSelect);
      const stop = this.cleanup;
      this.cleanup = () => {
        tabs.removeEventListener('qd-tabs-select', onSelect);
        stop?.();
      };
    }
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-diagram-stage')) {
  customElements.define('qd-diagram-stage', QdDiagramStage);
}
