/*
 * hyperbolic-tree island for the e-commerce search tutorial.
 *
 * The WANDS category tree drawn on a Poincaré disk, to show why a tree of
 * categories is a natural fit for hyperbolic geometry. In a flat plane the room
 * around a point grows with the square of the distance, but a catalog tree
 * roughly multiplies its categories at every level, so the deep levels get
 * crowded. In the Poincaré disk the room grows exponentially toward the rim, and
 * the rim is infinitely far away, so every level fits. Drag to walk through the
 * tree: the point under the pointer comes to the center and everything else
 * moves with the Möbius map that keeps angles and geodesics intact.
 *
 * This is a layout of the real WANDS category tree (counts from
 * static/articles_data/ecommerce-search/wands-shape.json), not a learned
 * embedding, and Qdrant does not offer a hyperbolic distance metric. The island
 * only illustrates the geometry.
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-shape.json';
const NS = 'http://www.w3.org/2000/svg';
const LEVEL_STEP = [1.45, 1.15, 1.15, 1.15];
const SIZE = 500;
const SAMPLES = 9;

function el(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.append(node);
  return node;
}

function html(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  for (const child of children) node.append(child);
  return node;
}

const fmt = (v) => v.toLocaleString('en-US');

/* Complex arithmetic on [re, im] pairs and Möbius matrices [[a, b], [c, d]]. */
const cmul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
const cadd = (p, q) => [p[0] + q[0], p[1] + q[1]];
const cdiv = (p, q) => {
  const d = q[0] * q[0] + q[1] * q[1];
  return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d];
};
const conj = (p) => [p[0], -p[1]];
const mobius = (m, z) => cdiv(cadd(cmul(m[0], z), m[1]), cadd(cmul(m[2], z), m[3]));
const mmul = (m, n) => [
  cadd(cmul(m[0], n[0]), cmul(m[1], n[2])),
  cadd(cmul(m[0], n[1]), cmul(m[1], n[3])),
  cadd(cmul(m[2], n[0]), cmul(m[3], n[2])),
  cadd(cmul(m[2], n[1]), cmul(m[3], n[3])),
];
// Translation of the disk that moves the point -d to the origin direction: z -> (z + d) / (1 + conj(d) z).
const shift = (d) => [[1, 0], d, conj(d), [1, 0]];
const IDENTITY = [[1, 0], [0, 0], [0, 0], [1, 0]];

export async function mount(node) {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
    data = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('hyperbolic-tree:', error);
    return;
  }

  /* ---- layout in the disk ----------------------------------------------------------- */
  // Flatten the tree. Each node gets an angle from the share of leaves under it
  // and a hyperbolic radius from its depth, then the Euclidean radius tanh(h / 2).
  const nodes = [];
  const leaves = (t) => (t[3] && t[3].length ? t[3].reduce((s, k) => s + leaves(k), 0) : 1);
  function place(t, depth, a0, a1, parent, h, pathNames) {
    const angle = (a0 + a1) / 2;
    const r = Math.tanh(h / 2);
    const entry = { name: t[0], n: t[1], q: t[2], depth, z: [r * Math.cos(angle), r * Math.sin(angle)], parent, path: pathNames, rho: depth === 0 ? 0.16 : 0.07 + 0.045 * Math.log10(Math.max(t[1], 10)) };
    nodes.push(entry);
    const index = nodes.length - 1;
    const kids = t[3] || [];
    const total = kids.reduce((s, k) => s + Math.sqrt(leaves(k)), 0);
    let a = a0;
    for (const k of kids) {
      const span = ((a1 - a0) * Math.sqrt(leaves(k))) / total;
      place(k, depth + 1, a, a + span, index, h + LEVEL_STEP[Math.min(depth, LEVEL_STEP.length - 1)], [...pathNames, k[0]]);
      a += span;
    }
  }
  place(data.tree, 0, 0, Math.PI * 2, -1, 0, []);
  // Geodesic between two disk points: translate a to the origin, draw the
  // straight segment to b, translate back.
  function geodesic(a, b) {
    const toOrigin = shift([-a[0], -a[1]]);
    const back = shift(a);
    const bb = mobius(toOrigin, b);
    const out = [];
    for (let s = 0; s <= SAMPLES; s++) out.push(mobius(back, [(bb[0] * s) / SAMPLES, (bb[1] * s) / SAMPLES]));
    return out;
  }
  const edges = nodes.map((nd) => (nd.parent < 0 ? null : geodesic(nodes[nd.parent].z, nd.z)));
  // Highlight the categories that hold at least 5% of the tutorial's judged pool.
  const POOL_SHARE = 0.05 * data.q418.products;
  nodes.forEach((nd) => {
    nd.hot = nd.q >= POOL_SHARE;
  });
  const queryNodes = nodes.map((nd, i) => i).filter((i) => nodes[i].hot);
  // The deepest node that still holds the tutorial's products: the "desk" end of the tree.
  const home = queryNodes.reduce((best, i) => (nodes[i].depth > nodes[best].depth || (nodes[i].depth === nodes[best].depth && nodes[i].q > nodes[best].q) ? i : best), queryNodes[0]);

  /* ---- DOM -------------------------------------------------------------------------------- */
  node.classList.add('ech');
  node.replaceChildren();
  const lab = html('div', { class: 'ech-lab' });
  node.append(lab);
  const stage = html('div', { class: 'ech-stage' });
  const svg = el('svg', { class: 'ech-svg', viewBox: `${-1.04} ${-1.04} 2.08 2.08`, role: 'application', tabindex: '0', 'aria-label': 'The WANDS category tree on a Poincaré disk. Drag or use the arrow keys to move through it.' });
  const edgeLayer = el('g', { class: 'ech-edges' }, svg);
  el('circle', { cx: 0, cy: 0, r: 1, class: 'ech-rim' }, svg);
  const nodeLayer = el('g', {}, svg);
  const labelLayer = el('g', { class: 'ech-labels' }, svg);
  stage.append(svg);

  const side = html('div', { class: 'ech-side' });
  const readout = html('div', { class: 'ech-read', 'aria-live': 'polite' });
  const jump = html('div', { class: 'ech-jump' });
  const homeButton = html('button', { class: 'ech-btn', type: 'button', text: 'Fly to the tutorial query' });
  const centerButton = html('button', { class: 'ech-btn', type: 'button', text: 'Back to the root' });
  jump.append(homeButton, centerButton);
  side.append(
    html('div', { class: 'ech-title', text: 'The catalog tree on a hyperbolic disk' }),
    html('p', { class: 'ech-text', text: 'Every ring is one level deeper in the WANDS category tree. The rim is infinitely far away, so the crowded deep levels still fit. Drag to walk through it.' }),
    jump,
    readout,
    html('div', { class: 'ech-legend' }, html('span', { class: 'ech-key' }, html('i', { class: 'ech-swatch' }), document.createTextNode('category')), html('span', { class: 'ech-key' }, html('i', { class: 'ech-swatch ech-swatch--q' }), document.createTextNode(`holds at least 5% of the products judged for “${data.q418.text}”`))),
    html('p', { class: 'ech-note', text: 'This is a layout of the real category tree, not a learned embedding. Qdrant has no hyperbolic distance metric, so the picture explains the geometry only.' })
  );
  lab.append(stage, side);

  const circles = nodes.map((nd, i) => {
    const c = el('circle', { class: `ech-node${nd.hot ? ' is-q' : ''}` }, nodeLayer);
    c.dataset.i = String(i);
    return c;
  });
  const paths = edges.map((e, i) => (e ? el('path', { class: `ech-edge${nodes[i].hot ? ' is-q' : ''}` }, edgeLayer) : null));

  /* ---- view ----------------------------------------------------------------------------- */
  let M = IDENTITY;
  let selected = 0;
  let hovered = null;
  const pos = nodes.map(() => [0, 0]);

  function draw() {
    for (let i = 0; i < nodes.length; i++) {
      const w = mobius(M, nodes[i].z);
      pos[i] = w;
      const mag2 = w[0] * w[0] + w[1] * w[1];
      const r = (nodes[i].rho * (1 - mag2)) / 2;
      circles[i].setAttribute('cx', w[0].toFixed(4));
      circles[i].setAttribute('cy', w[1].toFixed(4));
      circles[i].setAttribute('r', Math.max(r, 0.002).toFixed(4));
      circles[i].classList.toggle('is-selected', i === selected);
      if (paths[i]) {
        let d = '';
        edges[i].forEach((p, k) => {
          const q = mobius(M, p);
          d += `${k ? 'L' : 'M'}${q[0].toFixed(4)} ${q[1].toFixed(4)}`;
        });
        paths[i].setAttribute('d', d);
      }
    }
    // Labels: biggest categories first, skipping any that would overlap one already placed.
    labelLayer.replaceChildren();
    const order = nodes.map((_, i) => i).filter((i) => pos[i][0] ** 2 + pos[i][1] ** 2 < 0.62).sort((a, b) => nodes[b].n - nodes[a].n);
    const placed = [];
    // Keep labels about 12.5 px tall whatever the displayed width.
    const ppu = (svg.getBoundingClientRect().width || 520) / 2.08;
    const fs = Math.max(0.052, 12.5 / ppu);
    for (const i of order) {
      const full = nodes[i].name;
      const name = full.length > 20 ? `${full.slice(0, 19)}…` : full;
      const w = name.length * fs * 0.56 + 0.02;
      const x = pos[i][0];
      const y = pos[i][1] - Math.max(parseFloat(circles[i].getAttribute('r')), 0.01) - 0.016;
      const box = [x - w / 2, y - fs, x + w / 2, y + 0.012];
      if (placed.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
      placed.push(box);
      const t = el('text', { x: x.toFixed(4), y: y.toFixed(4), 'text-anchor': 'middle', class: `ech-label${i === selected ? ' is-selected' : ''}` }, labelLayer);
      t.style.fontSize = `${fs.toFixed(4)}px`;
      t.textContent = name;
      if (placed.length > 14) break;
    }
  }

  function describe(i) {
    const nd = nodes[i];
    const share = nd.n / nodes[0].n;
    const parts = [html('div', { class: 'ech-read-path', text: nd.path.length ? nd.path.join(' / ') : 'All products' }), html('div', { class: 'ech-read-n', text: `${fmt(nd.n)} products · ${(share * 100).toFixed(share < 0.1 ? 1 : 0)}% of the dataset` })];
    if (nd.q) parts.push(html('div', { class: 'ech-read-q', text: `${fmt(nd.q)} of the ${fmt(data.q418.products)} products judged for “${data.q418.text}” are here (${Math.round((nd.q / data.q418.products) * 100)}%)` }));
    const kids = nodes.filter((x) => x.parent === i).length;
    const of = i === 0 ? ` of ${data.categories_top}` : '';
    parts.push(html('div', { class: 'ech-read-d', text: `Level ${nd.depth}${kids ? ` · ${kids}${of} subcategories with 60 or more products` : ''}` }));
    readout.replaceChildren(...parts);
  }

  function select(i) {
    selected = i;
    describe(i);
    draw();
  }

  /* ---- interaction --------------------------------------------------------------------------- */
  let anim = null;
  function flyTo(i) {
    cancelAnimationFrame(anim);
    selected = i;
    describe(i);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = () => {
      const w = mobius(M, nodes[i].z);
      const dist = Math.hypot(w[0], w[1]);
      if (dist < 0.004 || reduce) {
        if (reduce) M = mmul(shift([-w[0], -w[1]]), M);
        draw();
        return;
      }
      M = mmul(shift([-w[0] * 0.14, -w[1] * 0.14]), M);
      draw();
      anim = requestAnimationFrame(step);
    };
    step();
  }
  homeButton.addEventListener('click', () => flyTo(home));
  centerButton.addEventListener('click', () => {
    cancelAnimationFrame(anim);
    M = IDENTITY;
    select(0);
  });

  const toDisk = (event) => {
    const box = svg.getBoundingClientRect();
    const scale = (2.08 / Math.min(box.width, box.height));
    return [(event.clientX - (box.left + box.width / 2)) * scale, (event.clientY - (box.top + box.height / 2)) * scale];
  };
  let drag = null;
  let moved = 0;
  svg.addEventListener('pointerdown', (event) => {
    cancelAnimationFrame(anim);
    drag = toDisk(event);
    moved = 0;
    svg.setPointerCapture(event.pointerId);
    svg.classList.add('is-drag');
  });
  svg.addEventListener('pointermove', (event) => {
    const p = toDisk(event);
    if (drag) {
      const d = [p[0] - drag[0], p[1] - drag[1]];
      moved += Math.hypot(d[0], d[1]);
      const len = Math.hypot(d[0], d[1]);
      const cap = len > 0.2 ? 0.2 / len : 1;
      M = mmul(shift([d[0] * cap, d[1] * cap]), M);
      drag = p;
      draw();
      return;
    }
    // Hover: nearest node within its circle.
    let best = null;
    let bestD = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = Math.hypot(pos[i][0] - p[0], pos[i][1] - p[1]);
      const r = Math.max(parseFloat(circles[i].getAttribute('r')), 0.02);
      if (d < r + 0.015 && d < bestD) {
        best = i;
        bestD = d;
      }
    }
    if (best !== hovered) {
      hovered = best;
      svg.style.cursor = best === null ? 'grab' : 'pointer';
    }
  });
  const release = (event) => {
    if (drag && moved < 0.02) {
      const p = toDisk(event);
      let best = null;
      let bestD = Infinity;
      for (let i = 0; i < nodes.length; i++) {
        const d = Math.hypot(pos[i][0] - p[0], pos[i][1] - p[1]);
        const r = Math.max(parseFloat(circles[i].getAttribute('r')), 0.02);
        if (d < r + 0.02 && d < bestD) {
          best = i;
          bestD = d;
        }
      }
      if (best !== null) flyTo(best);
    }
    drag = null;
    svg.classList.remove('is-drag');
  };
  svg.addEventListener('pointerup', release);
  svg.addEventListener('pointercancel', () => {
    drag = null;
    svg.classList.remove('is-drag');
  });
  svg.addEventListener('keydown', (event) => {
    const k = { ArrowLeft: [0.08, 0], ArrowRight: [-0.08, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[event.key];
    if (!k) return;
    event.preventDefault();
    cancelAnimationFrame(anim);
    M = mmul(shift(k), M);
    draw();
  });

  describe(0);
  draw();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => draw()).observe(svg);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
