/*
 * where-it-runs island: where each deployment option runs, and how your
 * application communicates with it
 * (content/documentation/deployment-options/_index.md).
 *
 * Three chips switch between three views:
 *
 * - Dedicated clusters: your application calls a cluster over the network. The
 *   cluster's nodes each hold their own disk. The zone around it is neutral
 *   and labelled "Qdrant Cloud or your infrastructure", because the deployment
 *   model decides where it runs.
 * - Serverless: your application calls Qdrant Cloud. There are no nodes:
 *   compute for writes and search sits on object storage, which holds your
 *   collections.
 * - Qdrant Edge: no network. Your application process holds Qdrant Edge, which
 *   keeps its data on local storage.
 *
 * Who operates what is left out on purpose; the table below the island covers
 * it, and for dedicated clusters it depends on the deployment model.
 *
 * Storage is drawn as plain boxes with a dark outline; a dedicated node holds
 * its disk. Static drawings, no motion. Two compositions: a wide one, and a stacked one
 * for containers narrower than NARROW_PX. `figure()` has no DOM dependency, so
 * the static fallback is generated from the same drawing.
 */

const NARROW_PX = 560;

const VIEWS = {
  dedicated: {
    label: 'Dedicated clusters',
    summary:
      'Your application sends requests over the network to a cluster. You choose the number of nodes and their CPU, RAM, and disk, and the data lives on the nodes’ disks. Depending on the deployment model, the cluster runs in Qdrant Cloud or on your own infrastructure.',
    aria: 'Dedicated clusters. Your application sends requests over the network to a cluster of three nodes. Each node has its own CPU, RAM, and disk. The cluster runs in Qdrant Cloud or on your own infrastructure.',
  },
  serverless: {
    label: 'Serverless',
    summary:
      'Your application sends requests over the network to Qdrant Cloud, in the region you choose. There are no nodes to size: compute for writes and search scales with demand, and your collections live in object storage.',
    aria: 'Serverless. Your application sends requests over the network to Qdrant Cloud. There, compute for writes and search reads from and writes to object storage, which holds your collections. No nodes are drawn.',
  },
  edge: {
    label: 'Qdrant Edge',
    summary:
      'Qdrant Edge runs inside your application process, and keeps its data on local storage. There is no server and no network hop: your code calls it like a library.',
    aria: 'Qdrant Edge. Inside your application process, your application logic calls Qdrant Edge directly, and Qdrant Edge keeps its data on the device’s local storage. Nothing crosses the network.',
  },
};

// ---------------------------------------------------------------------------
// Drawing primitives. Everything is plain SVG with classes; arrowheads are
// polygons (not markers), so the exported fallback needs no <defs>.

// Text baseline for a label centered vertically on cy (cap height ~0.35em).
const mid = (cy, size) => Math.round(cy + size * 0.35);

function zone(x, y, w, h, label, mod = '') {
  return (
    `<rect class="qi-dpo__zone${mod}" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
    `<text class="qi-dpo__zone-label" x="${x + 14}" y="${y + 22}">${label}</text>`
  );
}

function frame(x, y, w, h, label) {
  return (
    `<rect class="qi-dpo__frame" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    `<text class="qi-dpo__frame-label" x="${x + 12}" y="${y + 20}">${label}</text>`
  );
}

// kind: app (neutral), qdrant (accent), or store (storage outline). `sub` is an optional second line.
function box(x, y, w, h, name, kind, sub) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const text = sub
    ? `<text class="qi-dpo__name" x="${cx}" y="${mid(cy - 9, 14)}" text-anchor="middle">${name}</text>` +
      `<text class="qi-dpo__sub" x="${cx}" y="${mid(cy + 10, 12)}" text-anchor="middle">${sub}</text>`
    : `<text class="qi-dpo__name" x="${cx}" y="${mid(cy, 14)}" text-anchor="middle">${name}</text>`;
  return `<rect class="qi-dpo__box qi-dpo__box--${kind}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` + text;
}

// A node with its disk drawn inside it: the name and its CPU and RAM at the
// top, the disk below.
function node(x, y, w, h) {
  const cx = x + w / 2;
  return (
    `<rect class="qi-dpo__box qi-dpo__box--qdrant" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    `<text class="qi-dpo__name" x="${cx}" y="${y + 24}" text-anchor="middle">Node</text>` +
    `<text class="qi-dpo__sub" x="${cx}" y="${y + 44}" text-anchor="middle">CPU, RAM</text>` +
    box(x + 12, y + 58, w - 24, h - 70, 'Disk', 'store')
  );
}

const line = (x1, y1, x2, y2) => `<line class="qi-dpo__link" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;

// A straight arrow from (x1, y1) to (x2, y2), horizontal or vertical, with a
// polygon head at the end. `both` adds a head at the start too.
function arrow(x1, y1, x2, y2, label, lx, ly, anchor = 'middle', both = false) {
  const head = (x, y, dx, dy) => {
    // Unit direction (dx, dy), 10 long, 5 either side.
    const bx = x - dx * 10;
    const by = y - dy * 10;
    const px = -dy * 5;
    const py = dx * 5;
    return `<polygon class="qi-dpo__head" points="${x},${y} ${bx + px},${by + py} ${bx - px},${by - py}"/>`;
  };
  const len = Math.hypot(x2 - x1, y2 - y1);
  const dx = (x2 - x1) / len;
  const dy = (y2 - y1) / len;
  // Stop the line under the head so its end doesn't poke through the tip.
  const sx = both ? x1 + dx * 8 : x1;
  const sy = both ? y1 + dy * 8 : y1;
  return (
    `<line class="qi-dpo__arrow" x1="${sx}" y1="${sy}" x2="${x2 - dx * 8}" y2="${y2 - dy * 8}"/>` +
    head(x2, y2, dx, dy) +
    (both ? head(x1, y1, -dx, -dy) : '') +
    (label ? `<text class="qi-label qi-dpo__arrow-label" x="${lx}" y="${ly}" text-anchor="${anchor}">${label}</text>` : '')
  );
}

// ---------------------------------------------------------------------------
// Compositions

const WIDE = {
  view: [0, 0, 720, 266],
  // The application sits at the same place in the two client-server views.
  app: () => box(20, 80, 170, 60, 'Your application', 'app'),
  dedicated() {
    const nodes = [330, 445, 560].map((x) => node(x, 80, 100, 136)).join('');
    return (
      zone(280, 10, 425, 246, 'Qdrant Cloud or your infrastructure', ' qi-dpo__zone--open') +
      frame(310, 44, 365, 190, 'Cluster') +
      nodes +
      this.app() +
      arrow(190, 110, 310, 110, 'requests', 250, 101)
    );
  },
  serverless() {
    return (
      zone(280, 10, 425, 246, 'Qdrant Cloud, in your region') +
      box(310, 82, 365, 56, 'Compute', 'qdrant', 'writes and search, scales with demand') +
      box(310, 182, 365, 66, 'Object storage', 'store', 'your collections') +
      arrow(430, 138, 430, 182, 'write', 422, 165, 'end') +
      arrow(555, 182, 555, 138, 'read', 563, 165, 'start') +
      this.app() +
      arrow(190, 110, 310, 110, 'requests', 250, 101)
    );
  },
  edge() {
    return (
      zone(10, 10, 700, 246, 'Your application process') +
      box(80, 84, 200, 60, 'Application logic', 'app') +
      box(440, 84, 200, 60, 'Qdrant Edge', 'qdrant') +
      line(540, 144, 540, 176) +
      box(470, 176, 140, 48, 'Local storage', 'store') +
      arrow(280, 114, 440, 114, 'function calls', 360, 105)
    );
  },
};

const NARROW = {
  view: [0, 0, 400, 336],
  // The arrow runs down the right side, clear of the zone labels.
  app: () => box(230, 8, 160, 50, 'Your application', 'app'),
  dedicated() {
    const nodes = [44, 152, 260].map((x) => node(x, 172, 96, 126)).join('');
    return (
      zone(10, 104, 380, 224, 'Qdrant Cloud or your infrastructure', ' qi-dpo__zone--open') +
      frame(28, 136, 344, 180, 'Cluster') +
      nodes +
      this.app() +
      arrow(310, 58, 310, 136, 'requests', 302, 92, 'end')
    );
  },
  serverless() {
    return (
      zone(10, 104, 380, 224, 'Qdrant Cloud, in your region') +
      box(28, 136, 344, 60, 'Compute', 'qdrant', 'writes and search') +
      box(28, 248, 344, 64, 'Object storage', 'store', 'your collections') +
      arrow(130, 196, 130, 248, 'write', 122, 228, 'end') +
      arrow(250, 248, 250, 196, 'read', 258, 228, 'start') +
      this.app() +
      arrow(310, 58, 310, 136, 'requests', 302, 92, 'end')
    );
  },
  edge() {
    return (
      zone(10, 8, 380, 320, 'Your application process') +
      box(100, 76, 200, 52, 'Application logic', 'app') +
      box(100, 180, 200, 52, 'Qdrant Edge', 'qdrant') +
      line(200, 232, 200, 256) +
      box(120, 256, 160, 48, 'Local storage', 'store') +
      arrow(200, 128, 200, 180, 'function calls', 208, 159, 'start')
    );
  },
};

/** SVG markup for one view ('dedicated', 'serverless', 'edge') and layout ('wide', 'narrow'). */
export function figure(view = 'dedicated', layout = 'wide', attrs = '') {
  const L = layout === 'narrow' ? NARROW : WIDE;
  return (
    `<svg ${attrs} viewBox="${L.view.join(' ')}" role="img" aria-label="${VIEWS[view].aria}">` +
    `<g class="qi-dpo__drawing">${L[view]()}</g></svg>`
  );
}

// ---------------------------------------------------------------------------
// Island

export function mount(node) {
  node.classList.add('qi-dpo');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls">',
    '    <div class="qi-group" role="group" aria-label="Deployment option">',
    ...Object.entries(VIEWS).map(
      ([k, v]) => `      <button type="button" class="qi-chip" data-view="${k}" aria-pressed="false">${v.label}</button>`,
    ),
    '    </div>',
    '  </div>',
    '  <div class="qi-dpo__stage"></div>',
    '  <p class="qi-status qi-dpo__status" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('');

  const stage = node.querySelector('.qi-dpo__stage');
  const statusEl = node.querySelector('.qi-dpo__status');
  let view = 'dedicated';
  let isNarrow = null;

  function render() {
    stage.innerHTML = figure(view, isNarrow ? 'narrow' : 'wide', 'class="qi-svg"');
    statusEl.textContent = VIEWS[view].summary;
    node.querySelectorAll('[data-view]').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.view === view)));
  }

  node.querySelectorAll('[data-view]').forEach((c) =>
    c.addEventListener('click', () => {
      if (c.dataset.view === view) return;
      view = c.dataset.view;
      render();
    }),
  );

  function layout() {
    const n = node.clientWidth > 0 && node.clientWidth < NARROW_PX;
    if (n === isNarrow) return;
    isNarrow = n;
    node.classList.toggle('is-narrow', n);
    render();
  }

  layout();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(layout).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
