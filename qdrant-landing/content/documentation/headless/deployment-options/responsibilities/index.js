/*
 * responsibilities island: who runs what, and where, in each deployment model
 * for dedicated clusters (content/documentation/deployment-options/cluster-deployment.md).
 *
 * Four chips switch between Managed Cloud, Hybrid Cloud, Private Cloud, and
 * open source. The drawing nests the parts the way they run: infrastructure
 * holds Kubernetes (shown for Hybrid and Private only), which holds the Qdrant
 * Operator and the cluster, which holds your collections. Next to them is where you manage the cluster: the
 * Cloud Console, or your own tooling. Each part is tinted by who runs it
 * (Qdrant or you), and the zones around them say where they run. Your
 * application sends requests to your collections.
 *
 * Hybrid is the view the drawing is built for: Qdrant's Operator and Agent sit
 * inside your Kubernetes, managed from the Cloud Console in Qdrant Cloud.
 * Open source has no Operator; your tooling manages the cluster directly.
 *
 * Static drawings, no motion. Two compositions: a wide one, and a narrow one
 * for containers narrower than NARROW_PX. `figure()` has no DOM dependency,
 * so the static fallback is generated from the same drawing.
 */

const NARROW_PX = 600;

const CLOUD = 'Qdrant Cloud';
const YOURS = 'Your infrastructure';

// Owners: 'q' (Qdrant) or 'y' (you). `k8s` and `operator` are null when the
// view doesn't show them: Managed hides Kubernetes as a detail Qdrant runs,
// and open source runs on any runtime, without an Operator.
// `split`: the management side runs in a different place from the cluster.
const VIEWS = {
  managed: {
    label: 'Managed',
    title: 'Managed Cloud',
    summary:
      'On Managed Cloud, Qdrant runs the infrastructure and the cluster in Qdrant Cloud, and monitors them. You choose the cluster settings in the Cloud Console and manage your data.',
    zone: CLOUD,
    infra: ['q', 'AWS, GCP, or Azure'],
    k8s: null,
    operator: ['q', 'Qdrant Operator'],
    cluster: 'q',
    mgmt: ['q', 'Cloud Console', 'monitoring, alerts'],
    settings: 'Cluster settings',
  },
  hybrid: {
    label: 'Hybrid',
    title: 'Hybrid Cloud',
    summary:
      'On Hybrid Cloud, the cluster runs in your Kubernetes, on your infrastructure. Qdrant operates and monitors it there through the Operator and Agent, and you manage it in the Cloud Console. Kubernetes and the infrastructure are yours to run.',
    zone: YOURS,
    split: CLOUD,
    infra: ['y', 'Your cloud or data center'],
    k8s: ['y', 'Kubernetes', 'yours'],
    operator: ['q', 'Qdrant Operator', 'and Agent'],
    cluster: 'q',
    mgmt: ['q', 'Cloud Console', 'monitoring, alerts'],
    settings: 'Cluster settings',
  },
  private: {
    label: 'Private',
    title: 'Private Cloud',
    summary:
      'On Private Cloud, everything runs on your infrastructure, with no connection to Qdrant Cloud. You run the Qdrant Operator, manage the cluster through the Kubernetes API, and bring your own monitoring.',
    zone: YOURS,
    infra: ['y', 'Your cloud or data center'],
    k8s: ['y', 'Kubernetes', 'yours'],
    operator: ['y', 'Qdrant Operator'],
    cluster: 'y',
    mgmt: ['y', 'Your tooling', 'Kubernetes API'],
    settings: 'Cluster settings',
  },
  oss: {
    label: 'OSS',
    title: 'Open source',
    summary:
      'With open source Qdrant, you install, operate, and monitor it yourself, on any infrastructure. There is no Operator and no management UI.',
    zone: YOURS,
    infra: ['y', 'Your cloud or data center'],
    k8s: null,
    operator: null,
    cluster: 'y',
    mgmt: ['y', 'Your tooling', 'monitoring'],
    settings: 'Configuration',
  },
};

const WHO = { q: 'Qdrant', y: 'you' };

function aria(view) {
  const v = VIEWS[view];
  const parts = [
    `${v.title}.`,
    `In ${v.zone}: ${v.infra[1]} (run by ${WHO[v.infra[0]]})` +
      (v.k8s ? ` holds ${v.k8s[1]} (run by ${WHO[v.k8s[0]]}).` : '.'),
    v.operator
      ? `Inside it, the ${v.operator.slice(1).join(' ')} (run by ${WHO[v.operator[0]]}) runs the cluster (run by ${WHO[v.cluster]}).`
      : `Inside it runs the cluster (run by ${WHO[v.cluster]}), with no Operator.`,
    'The cluster holds your collections, run by you. Your application sends requests to them.',
    `${v.mgmt[1]} (${v.mgmt[2]}, run by ${WHO[v.mgmt[0]]}${v.split ? `, in ${v.split}` : ''}) manages the ${
      v.operator ? 'Operator' : 'cluster'
    }. ${v.settings} are yours.`,
  ];
  return parts.join(' ');
}

// ---------------------------------------------------------------------------
// Drawing primitives

const mid = (cy, size) => Math.round(cy + size * 0.35);

function zone(x, y, w, h, label) {
  return (
    `<rect class="qi-rsp__zone" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
    `<text class="qi-rsp__zone-label" x="${x + 14}" y="${y + 22}">${label}</text>`
  );
}

// A container: owner-tinted box with a header. The bold name sits top left;
// the muted detail sits at the right end of the same line (`twoLine` false),
// or on a second line under the name (`twoLine` true, for narrow layouts).
function container(x, y, w, h, owner, name, detail, twoLine) {
  const d = !detail
    ? ''
    : twoLine
      ? `<text class="qi-rsp__detail" x="${x + 12}" y="${y + 37}">${detail}</text>`
      : `<text class="qi-rsp__detail" x="${x + w - 12}" y="${y + 21}" text-anchor="end">${detail}</text>`;
  return (
    `<rect class="qi-rsp__box qi-rsp__o--${owner}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    `<text class="qi-rsp__name" x="${x + 12}" y="${y + 21}">${name}</text>` +
    d
  );
}

// A leaf box: owner-tinted, centered name with an optional second line.
function leaf(x, y, w, h, owner, name, sub) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const text = sub
    ? `<text class="qi-rsp__name" x="${cx}" y="${mid(cy - 8, 13)}" text-anchor="middle">${name}</text>` +
      `<text class="qi-rsp__detail" x="${cx}" y="${mid(cy + 10, 12)}" text-anchor="middle">${sub}</text>`
    : `<text class="qi-rsp__name" x="${cx}" y="${mid(cy, 13)}" text-anchor="middle">${name}</text>`;
  return `<rect class="qi-rsp__box qi-rsp__o--${owner}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` + text;
}

function arrowHead(x, y, dx, dy, cls) {
  const bx = x - dx * 10;
  const by = y - dy * 10;
  return `<polygon class="${cls}" points="${x},${y} ${bx - dy * 5},${by + dx * 5} ${bx + dy * 5},${by - dx * 5}"/>`;
}

// A straight arrow, solid or dashed, with a label.
function arrow(x1, y1, x2, y2, label, lx, ly, anchor, dashed) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const dx = (x2 - x1) / len;
  const dy = (y2 - y1) / len;
  const kind = dashed ? 'qi-rsp__arrow qi-rsp__arrow--manage' : 'qi-rsp__arrow';
  return (
    `<line class="${kind}" x1="${x1}" y1="${y1}" x2="${x2 - dx * 8}" y2="${y2 - dy * 8}"/>` +
    arrowHead(x2, y2, dx, dy, 'qi-rsp__arrowhead') +
    `<text class="qi-label qi-rsp__arrow-label" x="${lx}" y="${ly}" text-anchor="${anchor}">${label}</text>`
  );
}

function app(x, y, w, h) {
  return (
    `<rect class="qi-rsp__box qi-rsp__o--y" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    `<text class="qi-rsp__name" x="${x + w / 2}" y="${mid(y + h / 2, 13)}" text-anchor="middle">Your application</text>`
  );
}

// ---------------------------------------------------------------------------
// Compositions

// The two zones of the split view leave a gap wide enough for the
// "manages" label, so no zone border crosses it.
const WIDE = {
  view: [0, 0, 780, 362],
  draw(view) {
    const v = VIEWS[view];
    const zones = v.split
      ? zone(10, 70, 530, 284, v.zone) + zone(600, 70, 170, 284, v.split)
      : zone(10, 70, 760, 284, v.zone);
    const op = v.operator ? leaf(346, 196, 148, 60, v.operator[0], v.operator[1], v.operator[2]) : '';
    const runs = v.operator ? arrow(346, 226, 290, 226, 'runs', 318, 218, 'middle') : '';
    const manage = arrow(610, 226, v.operator ? 494 : 290, 226, 'manages', 570, 218, 'middle', true);
    return (
      zones +
      container(24, 102, 502, 238, v.infra[0], 'Infrastructure', v.infra[1]) +
      (v.k8s ? container(40, 134, 470, 192, v.k8s[0], v.k8s[1], v.k8s[2]) : '') +
      container(58, 166, 232, 144, v.cluster, 'Cluster') +
      leaf(76, 220, 196, 52, 'y', 'Your collections') +
      op +
      container(610, 166, 154, 144, v.mgmt[0], v.mgmt[1], v.mgmt[2], true) +
      leaf(620, 220, 134, 52, 'y', v.settings) +
      runs +
      manage +
      app(174, 6, 152, 40) +
      arrow(250, 46, 250, 220, 'requests', 258, 62, 'start')
    );
  },
};

const NARROW = {
  view: [0, 0, 400, 594],
  draw(view) {
    const v = VIEWS[view];
    const zones = v.split
      ? zone(10, 70, 380, 344, v.zone) + zone(10, 428, 380, 158, v.split)
      : zone(10, 70, 380, 516, v.zone);
    const op = v.operator ? leaf(100, 320, 200, 52, v.operator[0], v.operator[1], v.operator[2]) : '';
    const runs = v.operator ? arrow(200, 320, 200, 296, 'runs', 208, 312, 'start') : '';
    return (
      zones +
      container(22, 102, 356, 300, v.infra[0], 'Infrastructure', v.infra[1], true) +
      (v.k8s ? container(34, 150, 332, 238, v.k8s[0], v.k8s[1], v.k8s[2], true) : '') +
      container(48, 198, 304, 98, v.cluster, 'Cluster') +
      leaf(70, 232, 260, 48, 'y', 'Your collections') +
      op +
      container(48, 460, 304, 116, v.mgmt[0], v.mgmt[1], v.mgmt[2], true) +
      leaf(70, 516, 260, 46, 'y', v.settings) +
      runs +
      arrow(300, 460, 300, v.operator ? 372 : 296, 'manages', 308, 446, 'start', true) +
      app(226, 6, 150, 40) +
      arrow(300, 46, 300, 232, 'requests', 308, 62, 'start')
    );
  },
};

/** SVG markup for one view ('managed', 'hybrid', 'private', 'oss') and layout ('wide', 'narrow'). */
export function figure(view = 'managed', layout = 'wide', attrs = '') {
  const L = layout === 'narrow' ? NARROW : WIDE;
  return (
    `<svg ${attrs} viewBox="${L.view.join(' ')}" role="img" aria-label="${aria(view)}">` +
    `<g class="qi-rsp__drawing">${L.draw(view)}</g></svg>`
  );
}

// ---------------------------------------------------------------------------
// Island

export function mount(node) {
  node.classList.add('qi-rsp');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls qi-controls--split">',
    '    <div class="qi-group" role="group" aria-label="Deployment model">',
    ...Object.entries(VIEWS).map(
      ([k, v]) => `      <button type="button" class="qi-chip" data-view="${k}" aria-pressed="false">${v.label}</button>`,
    ),
    '    </div>',
    '    <div class="qi-group qi-rsp__legend" aria-hidden="true">',
    '      <span class="qi-hint qi-rsp__key"><span class="qi-rsp__swatch qi-rsp__o--q"></span>Run by Qdrant</span>',
    '      <span class="qi-hint qi-rsp__key"><span class="qi-rsp__swatch qi-rsp__o--y"></span>Run by you</span>',
    '    </div>',
    '  </div>',
    '  <div class="qi-rsp__stage"></div>',
    '  <p class="qi-status qi-rsp__status" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('');

  const stage = node.querySelector('.qi-rsp__stage');
  const statusEl = node.querySelector('.qi-rsp__status');
  let view = 'managed';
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
