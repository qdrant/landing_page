/*
 * overview island: PiPNN in three steps.
 *
 * Panel 1 splits the points into two overlapping groups, panel 2 compares every
 * pair of points inside one group, and panel 3 keeps only the best edges of
 * each point, so the two groups end up joined through the shared points.
 * Positions are illustrative.
 */

const NS = 'http://www.w3.org/2000/svg';
const S = 0.8; // scale from the 240 x 220 sketch to the panel
const PANEL_W = 224;
const PANEL_H = 176;
const PANEL_X = 216;
const PITCH = 200;
const VIEW_W = 440;

const POINTS = [[30, 40], [70, 90], [45, 150], [95, 55], [80, 165], [150, 60], [175, 115], [205, 45], [190, 175], [140, 170], [215, 110], [110, 120], [125, 95]];
const SHARED = [11, 12];
const BALLS = [
  { at: [70, 100], r: 80 },
  { at: [170, 110], r: 80 },
];
const STEPS = [
  { title: '1. Split', sub: 'Overlapping groups' },
  { title: '2. Compare', sub: 'All pairs in a group' },
  { title: '3. Prune', sub: 'Best edges, one graph' },
];
const K = 2;

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const members = BALLS.map((b) => POINTS.map((p, i) => [p, i]).filter(([p]) => dist(p, b.at) <= b.r).map(([, i]) => i));

// Each point keeps its nearest K neighbors among the points it shares a group with.
const EDGES = (() => {
  const seen = new Set();
  const out = [];
  POINTS.forEach((p, i) => {
    const mates = new Set();
    members.forEach((m) => { if (m.includes(i)) m.forEach((j) => { if (j !== i) mates.add(j); }); });
    [...mates].sort((a, b) => dist(p, POINTS[a]) - dist(p, POINTS[b])).slice(0, K).forEach((j) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!seen.has(key)) { seen.add(key); out.push([i, j]); }
    });
  });
  return out;
})();

let instanceId = 0;

function el(name, attrs, text) {
  const node = document.createElementNS(NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (text != null) node.textContent = text;
  return node;
}

const sc = ([x, y]) => [x * S + (PANEL_W - 240 * S) / 2, y * S + (PANEL_H - 220 * S) / 2];

export function mount(node) {
  const uid = ++instanceId;
  const height = PITCH * (STEPS.length - 1) + PANEL_H + 8;
  node.classList.add('pn-ov');
  node.innerHTML = [
    '<div class="qi-fig">',
    `  <svg class="qi-svg" viewBox="0 0 ${VIEW_W} ${height}" role="img" aria-label="PiPNN in three steps, top to bottom. The points are split into two overlapping groups, every pair of points inside a group is compared, and only the best edges of each point are kept, which joins the groups through the points they share."></svg>`,
    '</div>',
  ].join('');
  const svg = node.querySelector('svg');

  const arrowId = `pn-ov-arrow-${uid}`;
  svg.appendChild(el('defs', {})).innerHTML = `<marker id="${arrowId}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto"><path fill="currentColor" d="M0 0L10 5L0 10Z"/></marker>`;

  STEPS.forEach((step, i) => {
    const top = i * PITCH;
    svg.appendChild(el('text', { class: 'qi-title', x: 0, y: top + PANEL_H / 2 - 4 }, step.title));
    svg.appendChild(el('text', { class: 'qi-label', x: 0, y: top + PANEL_H / 2 + 20 }, step.sub));
    const g = el('g', { transform: `translate(${PANEL_X} ${top})` });
    svg.appendChild(g);
    g.appendChild(el('clipPath', { id: `pn-ov-clip-${uid}-${i}` })).appendChild(el('rect', { x: 0, y: 0, width: PANEL_W, height: PANEL_H, rx: 10 }));
    g.appendChild(el('rect', { class: 'qi-frame', x: 0, y: 0, width: PANEL_W, height: PANEL_H, rx: 10 }));
    const c = el('g', { 'clip-path': `url(#pn-ov-clip-${uid}-${i})` });
    g.appendChild(c);

    const ball = (k, cls) => {
      const [x, y] = sc(BALLS[k].at);
      c.appendChild(el('circle', { class: cls, cx: x, cy: y, r: BALLS[k].r * S }));
    };
    if (i === 0) {
      ball(0, 'pn-ov__ball');
      ball(1, 'pn-ov__ball pn-ov__ball--alt');
    }
    const line = (a, b, cls) => {
      const [x1, y1] = sc(POINTS[a]);
      const [x2, y2] = sc(POINTS[b]);
      c.appendChild(el('line', { class: cls, x1, y1, x2, y2 }));
    };
    if (i === 1) {
      ball(1, 'pn-ov__ball pn-ov__ball--alt pn-ov__ball--dim');
      ball(0, 'pn-ov__ball');
      const m = members[0];
      m.forEach((a, x) => m.slice(x + 1).forEach((b) => line(a, b, 'pn-ov__pair')));
    }
    if (i === 2) EDGES.forEach(([a, b]) => line(a, b, 'pn-ov__edge'));
    POINTS.forEach((p, k) => {
      const [x, y] = sc(p);
      const hot = SHARED.includes(k) && i !== 1;
      c.appendChild(el('circle', { class: `pn-ov__dot${hot ? ' pn-ov__dot--hot' : ''}`, cx: x, cy: y, r: hot ? 6 : 5 }));
    });

    if (i < STEPS.length - 1) {
      const x = PANEL_X + PANEL_W / 2;
      svg.appendChild(el('line', { class: 'pn-ov__arrow', style: 'color: var(--qi-muted)', x1: x, y1: top + PANEL_H + 5, x2: x, y2: top + PITCH - 5, 'marker-end': `url(#${arrowId})` }));
    }
  });

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
