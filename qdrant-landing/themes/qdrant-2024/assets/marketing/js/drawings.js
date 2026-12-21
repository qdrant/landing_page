/**
 * <qd-drawing name="...">: the kit's static SVG drawings (qdrant-brand-kit web/visuals/diagrams/*-card.tsx, the
 * Edge page's "Search Locally, Sync Centrally" cards), imported unmodified and rendered once into this element.
 *
 * The kit writes them as React components that return SVG. Through the JSX shim (js/shims/jsx-runtime.js) a
 * component returns a plain { type, props } tree, so this file calls the components and turns the tree into DOM:
 * SVG elements in the SVG namespace, React's camelCase attribute names (strokeWidth, textAnchor) in their SVG
 * spelling, and className as class. The drawings take their colors from the --web-scene-* variables, so they follow
 * the theme with no script. The kit's Tailwind classes on the wrapper have no CSS here; css/visuals/drawing.css
 * gives the wrapper, the dot grid, and the SVG their box instead.
 */
import { Fragment } from './shims/react.js';
import { EdgeIndexDrawing } from 'qdrant-brand-kit/web/visuals/diagrams/edge-index-card.tsx';
import { EdgeBackupDrawing } from 'qdrant-brand-kit/web/visuals/diagrams/edge-backup-card.tsx';
import { EdgeAnalyzeDrawing } from 'qdrant-brand-kit/web/visuals/diagrams/edge-analyze-card.tsx';
import { EdgeSyncDrawing } from 'qdrant-brand-kit/web/visuals/diagrams/edge-sync-card.tsx';

const drawings = {
  'edge-index-card': EdgeIndexDrawing,
  'edge-backup-card': EdgeBackupDrawing,
  'edge-analyze-card': EdgeAnalyzeDrawing,
  'edge-sync-card': EdgeSyncDrawing,
};

const SVG_NS = 'http://www.w3.org/2000/svg';
const SVG_TAGS = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan', 'defs', 'linearGradient', 'radialGradient', 'stop', 'clipPath', 'mask', 'pattern', 'use', 'title']);
// Attributes SVG spells in camelCase itself; every other camelCase prop is kebab-case in SVG (strokeWidth).
const CAMEL = new Set(['viewBox', 'preserveAspectRatio', 'gradientUnits', 'gradientTransform', 'patternUnits', 'patternContentUnits', 'clipPathUnits', 'maskUnits', 'maskContentUnits', 'textLength', 'lengthAdjust']);
const attrName = (key) => {
  if (key === 'className') return 'class';
  if (key === 'htmlFor') return 'for';
  if (key.startsWith('aria-') || key.startsWith('data-') || CAMEL.has(key)) return key;
  return key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
};

function render(node, parent, inSvg) {
  if (node == null || node === false || node === true) return;
  if (Array.isArray(node)) {
    node.forEach((child) => render(child, parent, inSvg));
    return;
  }
  if (typeof node === 'string' || typeof node === 'number') {
    parent.append(String(node));
    return;
  }
  const { type, props = {} } = node;
  if (typeof type === 'function') {
    render(type(props), parent, inSvg);
    return;
  }
  if (type === Fragment) {
    render(props.children, parent, inSvg);
    return;
  }
  const svg = inSvg || type === 'svg' || SVG_TAGS.has(type);
  const el = svg ? document.createElementNS(SVG_NS, type) : document.createElement(type);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'children' || key === 'key' || key === 'ref' || value == null || value === false) continue;
    if (key === 'style' && typeof value === 'object') {
      Object.assign(el.style, value);
      continue;
    }
    el.setAttribute(attrName(key), value === true ? 'true' : String(value));
  }
  render(props.children, el, svg && type !== 'foreignObject');
  parent.append(el);
}

class QdDrawing extends HTMLElement {
  connectedCallback() {
    if (this.dataset.rendered !== undefined) return;
    const drawing = drawings[this.getAttribute('name')];
    if (!drawing) {
      console.warn(`qd-drawing: no kit drawing named "${this.getAttribute('name')}"`);
      return;
    }
    render(drawing({}), this, false);
    this.dataset.rendered = '';
  }
}

if (!customElements.get('qd-drawing')) {
  customElements.define('qd-drawing', QdDrawing);
}
