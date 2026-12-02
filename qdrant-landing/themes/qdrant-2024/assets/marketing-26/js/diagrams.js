/**
 * <qd-diagram name="...">: the kit's canvas diagrams (qdrant-brand-kit web/visuals/diagrams/*.tsx), imported
 * unmodified from the pinned kit, so a kit bump brings their changes with it.
 *
 * Each kit file exports a React component that only wraps a plain scene object: <SceneCanvas scene={scene} />.
 * React is replaced at build time by the stand-ins in js/shims/ (an element is { type, props }), so calling the
 * component returns that element, and the scene is read out of it. The scene then runs on marketing-26's own
 * engine (js/lib/scene.js, a port of the kit's SceneCanvas): sized to its box, colored from the --web-scene-*
 * variables, drawing only while on screen, one still frame for reduced motion.
 *
 * Partial: partials/marketing-26/visuals/diagram.html.
 */
import { mountCanvasScene, sceneCanvas } from './lib/scene.js';

import { Hybrid } from 'qdrant-brand-kit/web/visuals/diagrams/hybrid.tsx';
import { LateInteraction } from 'qdrant-brand-kit/web/visuals/diagrams/late-interaction.tsx';
import { FilteredRoute } from 'qdrant-brand-kit/web/visuals/diagrams/filtered-route.tsx';
import { Quantization } from 'qdrant-brand-kit/web/visuals/diagrams/quantization.tsx';
import { Projector } from 'qdrant-brand-kit/web/visuals/diagrams/projector.tsx';
import { Rerank } from 'qdrant-brand-kit/web/visuals/diagrams/rerank.tsx';
import { Benchmark } from 'qdrant-brand-kit/web/visuals/diagrams/benchmark.tsx';
import { Indexing } from 'qdrant-brand-kit/web/visuals/diagrams/indexing.tsx';
import { Storage } from 'qdrant-brand-kit/web/visuals/diagrams/storage.tsx';
import { Inference } from 'qdrant-brand-kit/web/visuals/diagrams/inference.tsx';
import { Rag } from 'qdrant-brand-kit/web/visuals/diagrams/rag.tsx';
import { AgentMemory } from 'qdrant-brand-kit/web/visuals/diagrams/agent-memory.tsx';
import { Recommend } from 'qdrant-brand-kit/web/visuals/diagrams/recommend.tsx';
import { Anomaly } from 'qdrant-brand-kit/web/visuals/diagrams/anomaly.tsx';
import { HnswLayers } from 'qdrant-brand-kit/web/visuals/diagrams/hnsw-layers.tsx';
import { ManagedScaling } from 'qdrant-brand-kit/web/visuals/diagrams/managed-scaling.tsx';
import { CloudOperations } from 'qdrant-brand-kit/web/visuals/diagrams/cloud-operations.tsx';
import { HybridResponsibility } from 'qdrant-brand-kit/web/visuals/diagrams/hybrid-responsibility.tsx';
import { OnPremise } from 'qdrant-brand-kit/web/visuals/diagrams/on-premise.tsx';
import { DataSovereignty } from 'qdrant-brand-kit/web/visuals/diagrams/data-sovereignty.tsx';
import { EdgeFacet } from 'qdrant-brand-kit/web/visuals/diagrams/edge-facet.tsx';
import { EdgeMissionControl } from 'qdrant-brand-kit/web/visuals/diagrams/edge-mission-control.tsx';
import { EdgeSmartGlasses } from 'qdrant-brand-kit/web/visuals/diagrams/edge-smart-glasses.tsx';
import { EdgeSentinel } from 'qdrant-brand-kit/web/visuals/diagrams/edge-sentinel.tsx';
import { EdgeVisualSearch } from 'qdrant-brand-kit/web/visuals/diagrams/edge-visual-search.tsx';
import { ServerlessTenants } from 'qdrant-brand-kit/web/visuals/diagrams/serverless-tenants.tsx';
// Not a diagram file, but drawn the same way: the Home hero's planet (web/visuals/vector-planet.tsx).
import { VectorPlanet } from 'qdrant-brand-kit/web/visuals/vector-planet.tsx';

// The names the partial accepts: the kit file's name (web/visuals/diagrams/<name>.tsx).
const components = {
  hybrid: Hybrid,
  'late-interaction': LateInteraction,
  'filtered-route': FilteredRoute,
  quantization: Quantization,
  projector: Projector,
  rerank: Rerank,
  benchmark: Benchmark,
  indexing: Indexing,
  storage: Storage,
  inference: Inference,
  rag: Rag,
  'agent-memory': AgentMemory,
  recommend: Recommend,
  anomaly: Anomaly,
  'hnsw-layers': HnswLayers,
  'managed-scaling': ManagedScaling,
  'cloud-operations': CloudOperations,
  'hybrid-responsibility': HybridResponsibility,
  'on-premise': OnPremise,
  'data-sovereignty': DataSovereignty,
  'edge-facet': EdgeFacet,
  'edge-mission-control': EdgeMissionControl,
  'edge-smart-glasses': EdgeSmartGlasses,
  'edge-sentinel': EdgeSentinel,
  'edge-visual-search': EdgeVisualSearch,
  'serverless-tenants': ServerlessTenants,
  'vector-planet': VectorPlanet,
};

// Finds the first element in a component's output that carries a scene.
function findScene(node) {
  if (!node || typeof node !== 'object') return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findScene(child);
      if (found) return found;
    }
    return null;
  }
  if (node.props?.scene) return node.props.scene;
  return findScene(node.props?.children);
}

// The text of any screen-reader-only element the component renders beside its canvas (the benchmark's summary
// of its figures), so it stays in step with the kit's data.
function srText(node) {
  if (!node || typeof node !== 'object') return '';
  if (Array.isArray(node)) return node.map(srText).filter(Boolean).join(' ');
  const props = node.props ?? {};
  if (String(props.className ?? '').split(/\s+/).includes('sr-only')) return textOf(props.children);
  return srText(props.children);
}
function textOf(node) {
  if (node == null || node === false) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  return textOf(node.props?.children);
}

class QdDiagram extends HTMLElement {
  connectedCallback() {
    const name = this.getAttribute('name');
    const component = components[name];
    const output = component && component({});
    const scene = findScene(output);
    if (!scene) {
      console.warn(`qd-diagram: no kit diagram named "${name}"`);
      return;
    }
    // A component that names itself as an image (the vector planet) gives this element its role and label.
    const label = output?.props?.['aria-label'];
    if (output?.props?.role === 'img' && label) {
      this.setAttribute('role', 'img');
      this.setAttribute('aria-label', label);
    }
    // The canvas is decorative (aria-hidden); a summary the kit gives for screen readers goes beside it.
    const summary = srText(output).trim();
    if (summary && !this.querySelector(':scope > .visually-hidden')) {
      const p = document.createElement('p');
      p.className = 'visually-hidden';
      p.textContent = summary;
      this.append(p);
    }
    this.cleanup = mountCanvasScene(sceneCanvas(this), scene);
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-diagram')) {
  customElements.define('qd-diagram', QdDiagram);
}
