/*
 * Benchmark pipeline island for blog/agentic-benchmarking.
 *
 * Maps the post's tips onto the three parts of a benchmark: the system, the
 * experiments, and the metrics. The column of a blog post is narrow, so the
 * three parts are stacked as colored bands and the experiments band holds
 * three side-by-side steps. Static: the caption in the post carries the
 * explanation. No measured data, only the flow of the argument. Pure SVG + CSS on the shared island design system
 * (islands.scss).
 */

const NS = 'http://www.w3.org/2000/svg';
let instanceId = 0;

// Geometry (viewBox 560 x 446): three bands from the system to the metrics.
const W = 560;
const H = 446;
const PARTS = [
  { id: 'system', label: 'The system', y: 2, h: 104 },
  { id: 'experiments', label: 'The experiments', y: 142, h: 158 },
  { id: 'metrics', label: 'The metrics', y: 340, h: 104 },
];

// Icons live on a 24 x 24 grid and are drawn in white on a colored disc.
const ICONS = {
  book: ['M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z', 'M20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z'],
  data: ['M5 6a7 3 0 1 0 14 0a7 3 0 1 0-14 0','M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6', 'M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3'],
  spec: ['M7 4h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M9 9h6', 'M9 13h6', 'M9 17h3'],
  repeat: ['M17 2l4 4-4 4', 'M3 11V9a3 3 0 0 1 3-3h15', 'M7 22l-4-4 4-4', 'M21 13v2a3 3 0 0 1-3 3H3'],
  chart: ['M6 20v-9', 'M12 20V5', 'M18 20v-6'],
};

const STEPS = [
  { id: 'internals', part: 'system', icon: 'book', x: 22, y: 34, w: 516, h: 64, wide: true, title: 'Know its internals', lines: ['Docs, source, and SDK, linked from code comments'] },
  { id: 'data', part: 'experiments', icon: 'data', x: 22, y: 174, w: 158, h: 118, title: 'Real data', lines: ['No synthetic data,', 'real ground truth'] },
  { id: 'spec', part: 'experiments', icon: 'spec', x: 201, y: 174, w: 158, h: 118, title: 'Spec first', lines: ['Targets, methods,', 'and metrics'] },
  { id: 'run', part: 'experiments', icon: 'repeat', x: 380, y: 174, w: 158, h: 118, title: 'Run and repeat', lines: ['Read the code,', 'run it twice'] },
  { id: 'report', part: 'metrics', icon: 'chart', x: 22, y: 372, w: 516, h: 64, wide: true, title: 'Deterministic report', lines: ['Saved raw data in, code-generated charts out'] },
];

function el(name, attrs, text) {
  const node = document.createElementNS(NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mount(node) {
  node.classList.add('qi-bp');
  const arrowId = `qi-bp-arrow-${++instanceId}`;

  node.innerHTML = [
    '<div class="qi-fig">',
    `  <svg class="qi-svg qi-bp__svg" viewBox="0 0 ${W} ${H}" role="img"`,
    '    aria-label="Benchmark pipeline in three parts. The system: know its internals. The experiments: use real data, write the spec first, then run and repeat. The metrics: save raw data and generate the report with code.">',
    '    <defs>',
    `      <marker id="${arrowId}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">`,
    '        <path class="qi-bp__arrowhead" d="M 0 0 L 10 5 L 0 10 z"/>',
    '      </marker>',
    '    </defs>',
    '    <g class="qi-bp__layer"></g>',
    '  </svg>',
    '</div>',
  ].join('');

  const layer = node.querySelector('.qi-bp__layer');

  PARTS.forEach((p) => {
    const g = el('g', { class: `qi-bp__part qi-bp__part--${p.id}` });
    g.appendChild(el('rect', { class: 'qi-bp__frame', x: 2, y: p.y, width: W - 4, height: p.h, rx: 8 }));
    g.appendChild(el('text', { class: 'qi-bp__frame-label', x: 16, y: p.y + 22 }, p.label));
    layer.appendChild(g);
  });

  STEPS.forEach((s) => {
    const g = el('g', { class: `qi-bp__box qi-bp__part--${s.part}` });
    g.appendChild(el('rect', { class: 'qi-bp__box-rect', x: s.x, y: s.y, width: s.w, height: s.h, rx: 6 }));
    // Icon disc: left of the text in wide boxes, above it in tall ones.
    const cx = s.wide ? s.x + 32 : s.x + s.w / 2;
    const cy = s.wide ? s.y + s.h / 2 : s.y + 30;
    g.appendChild(el('circle', { class: 'qi-bp__disc', cx, cy, r: 18 }));
    const icon = el('g', { class: 'qi-bp__icon', transform: `translate(${cx - 12} ${cy - 12})` });
    ICONS[s.icon].forEach((d) => icon.appendChild(el('path', { d })));
    g.appendChild(icon);
    if (s.wide) {
      g.appendChild(el('text', { class: 'qi-title', x: s.x + 64, y: s.y + 28 }, s.title));
      s.lines.forEach((line, i) => g.appendChild(el('text', { class: 'qi-label', x: s.x + 64, y: s.y + 48 + i * 16 }, line)));
    } else {
      g.appendChild(el('text', { class: 'qi-title', x: s.x + s.w / 2, y: s.y + 70, 'text-anchor': 'middle' }, s.title));
      s.lines.forEach((line, i) => g.appendChild(el('text', { class: 'qi-label', x: s.x + s.w / 2, y: s.y + 90 + i * 16, 'text-anchor': 'middle' }, line)));
    }
    layer.appendChild(g);
  });

  const wire = (d) => layer.appendChild(el('path', { class: 'qi-bp__wire', d, 'marker-end': `url(#${arrowId})` }));
  // Between the three experiment steps.
  const midY = 174 + 59;
  wire(`M ${22 + 158 + 3} ${midY} H ${201 - 4}`);
  wire(`M ${201 + 158 + 3} ${midY} H ${380 - 4}`);
  // Between the bands: the system informs the experiments, which hand raw data to the metrics.
  wire(`M ${W / 2} ${PARTS[0].y + PARTS[0].h + 3} V ${PARTS[1].y - 4}`);
  wire(`M ${W / 2} ${PARTS[1].y + PARTS[1].h + 3} V ${PARTS[2].y - 4}`);
  layer.appendChild(el('text', { class: 'qi-label', x: W / 2 + 14, y: PARTS[1].y + PARTS[1].h + 26 }, 'raw data'));

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
