/*
 * overview island: the parts of Qdrant Serverless and how data moves between
 * them (content/documentation/serverless/architecture.md).
 *
 * Object storage holds every collection. The API records incoming writes in a
 * write-ahead log (WAL); the updater applies them from the WAL to the
 * collection, and the indexer builds indexes for new segments. The drawing
 * doesn't say where the WAL lives. Search workers hold no data of their own:
 * they load what queries need from object storage into memory and a local
 * disk cache.
 *
 * Three chips highlight the whole figure, the write path, or the read path.
 * Two compositions, both layered top to bottom with the read side on the left
 * and the write side on the right: a wide drawing, and a compact one for
 * containers narrower than NARROW_PX. Pure SVG + CSS on the shared island design system
 * (island.scss). `figure()` has no DOM dependency, so the static fallback can
 * be generated from the same drawing.
 */

const NARROW_PX = 600;

const LABEL =
  'Qdrant Serverless architecture. An application sends requests to the API. Writes are recorded in a write-ahead log, applied to the collection in object storage by the updater, and indexed by the indexer. Queries go to search workers, which load collection data from object storage into memory and a local disk cache.';

const MODES = {
  all: {
    label: 'Everything',
    text: 'Object storage holds every collection. Writes and searches take separate paths, and each scales on its own. Pick a path to follow it.',
  },
  w: {
    label: 'Write path',
    text: 'The API records each write in a write-ahead log (WAL). The updater applies writes from the WAL to the collection in object storage, and the indexer builds indexes for new segments. Neither runs on the search workers.',
  },
  r: {
    label: 'Read path',
    text: 'The API routes each query to a search worker. The worker loads what the query needs from object storage into memory and a local disk cache, and picks up changes as the write path makes them.',
  },
};

// Path tags: w = write path, r = read path, b = both.
function box(x, y, w, h, name, sub, kind, path) {
  const cx = x + w / 2;
  const nameY = sub ? y + h / 2 - 3 : y + h / 2 + 5;
  return (
    `<g class="qi-sov__part qi-sov__k--${kind}" data-path="${path}">` +
    `<rect class="qi-sov__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    `<text class="qi-sov__name" x="${cx}" y="${nameY}" text-anchor="middle">${name}</text>` +
    (sub ? `<text class="qi-label" x="${cx}" y="${nameY + 18}" text-anchor="middle">${sub}</text>` : '') +
    '</g>'
  );
}

function frame(x, y, w, h, label, labelY, path) {
  return (
    `<g class="qi-sov__part" data-path="${path}">` +
    `<rect class="qi-sov__frame" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>` +
    `<text class="qi-sov__frame-label" x="${x + 12}" y="${labelY}">${label}</text>` +
    '</g>'
  );
}

// A search worker: its name, then a memory strip and a disk-cache strip.
function worker(x, y, w, h, row) {
  const strip = (sx, sy, sw, sh, text) =>
    `<rect class="qi-sov__strip" x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="4"/>` +
    `<text class="qi-label" x="${sx + sw / 2}" y="${sy + sh / 2 + 4}" text-anchor="middle">${text}</text>`;
  let inner;
  if (row) {
    // Narrow: name on top, strips side by side.
    const sw = (w - 30) / 2;
    inner =
      `<text class="qi-sov__name qi-sov__name--sm" x="${x + 10}" y="${y + 18}">worker</text>` +
      strip(x + 10, y + 26, sw, h - 34, 'memory') +
      strip(x + 20 + sw, y + 26, sw, h - 34, 'disk');
  } else {
    inner =
      `<text class="qi-sov__name qi-sov__name--sm" x="${x + w / 2}" y="${y + 20}" text-anchor="middle">worker</text>` +
      strip(x + 8, y + 32, w - 16, 34, 'memory') +
      strip(x + 8, y + 74, w - 16, 34, 'disk');
  }
  return (
    `<g class="qi-sov__part qi-sov__k--read" data-path="r">` +
    `<rect class="qi-sov__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    inner +
    '</g>'
  );
}

// An edge is a polyline with an arrowhead at the end, optionally at the start.
function edge(id, points, path, label, both) {
  const d = 'M' + points.map((p) => p.join(' ')).join(' L');
  const kind = path === 'w' ? 'write' : path === 'r' ? 'read' : 'both';
  let out =
    `<g class="qi-sov__part qi-sov__k--${kind}" data-path="${path}">` +
    `<path class="qi-sov__edge" d="${d}" marker-end="url(#qi-sov-${id}-${kind})"` +
    (both ? ` marker-start="url(#qi-sov-${id}-${kind})"` : '') +
    '/>';
  if (label) out += `<text class="qi-label qi-sov__edge-label" x="${label[0]}" y="${label[1]}" text-anchor="middle">${label[2]}</text>`;
  return out + '</g>';
}

function defs(id) {
  return (
    '<defs>' +
    ['write', 'read', 'both']
      .map(
        (k) =>
          `<marker id="qi-sov-${id}-${k}" class="qi-sov__k--${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">` +
          '<path class="qi-sov__head" d="M0 0 L10 5 L0 10 z"/></marker>',
      )
      .join('') +
    '</defs>'
  );
}

// Layers, top to bottom: application, API, then search workers next to the
// write path (WAL, updater, indexer), then object storage. The read side is
// on the left and the write side on the right.
const WIDE = [960, 588];
function wide(id) {
  return [
    defs(id),
    frame(100, 204, 330, 166, 'Search workers', 226, 'r'),
    frame(530, 204, 330, 272, 'Write path', 226, 'w'),
    box(410, 8, 140, 58, 'Application', 'your client', 'app', 'b'),
    box(410, 106, 140, 58, 'API', 'one endpoint', 'api', 'b'),
    worker(107, 240, 96, 116),
    worker(217, 240, 96, 116),
    worker(327, 240, 96, 116),
    box(595, 240, 150, 56, 'WAL', 'write-ahead log', 'write', 'w'),
    box(595, 320, 150, 56, 'Updater', 'applies writes', 'write', 'w'),
    box(595, 400, 150, 56, 'Indexer', 'builds indexes', 'write', 'w'),
    box(100, 520, 760, 60, 'Object storage', 'all collections', 'store', 'b'),
    edge(id, [[480, 66], [480, 104]], 'b', null, true),
    edge(id, [[410, 135], [265, 135], [265, 202]], 'r'),
    edge(id, [[550, 135], [670, 135], [670, 238]], 'w'),
    edge(id, [[670, 296], [670, 318]], 'w'),
    edge(id, [[670, 376], [670, 398]], 'w'),
    edge(id, [[745, 348], [800, 348], [800, 518]], 'w', [851, 500, 'apply writes'], true),
    edge(id, [[670, 456], [670, 518]], 'w', [700, 500, 'index'], true),
    edge(id, [[265, 520], [265, 372]], 'r', [292, 500, 'load']),
  ].join('');
}

const NARROW = [400, 542];
function narrow(id) {
  return [
    defs(id),
    frame(10, 200, 185, 228, 'Search workers', 222, 'r'),
    frame(205, 200, 185, 228, 'Write path', 222, 'w'),
    box(130, 8, 140, 58, 'Application', 'your client', 'app', 'b'),
    box(130, 100, 140, 58, 'API', 'one endpoint', 'api', 'b'),
    worker(25, 236, 155, 54, true),
    worker(25, 296, 155, 54, true),
    worker(25, 356, 155, 54, true),
    box(220, 232, 155, 48, 'WAL', 'write-ahead log', 'write', 'w'),
    box(220, 300, 155, 48, 'Updater', 'applies writes', 'write', 'w'),
    box(220, 368, 155, 48, 'Indexer', 'builds indexes', 'write', 'w'),
    box(40, 474, 320, 60, 'Object storage', 'all collections', 'store', 'b'),
    edge(id, [[200, 66], [200, 98]], 'b', null, true),
    edge(id, [[165, 158], [165, 198]], 'r'),
    edge(id, [[235, 158], [235, 198]], 'w'),
    edge(id, [[297, 280], [297, 298]], 'w'),
    edge(id, [[297, 348], [297, 366]], 'w'),
    edge(id, [[297, 416], [297, 472]], 'w', null, true),
    edge(id, [[102, 474], [102, 430]], 'r'),
  ].join('');
}

/** SVG markup for one composition: 'wide' or 'narrow'. No DOM needed. */
export function figure(layout, attrs = '') {
  const [w, h] = layout === 'narrow' ? NARROW : WIDE;
  const body = layout === 'narrow' ? narrow('n') : wide('w');
  return `<svg ${attrs} viewBox="0 0 ${w} ${h}" role="img" aria-label="${LABEL}">${body}</svg>`;
}

export function mount(node) {
  node.classList.add('qi-sov');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls">',
    '    <div class="qi-group" role="group" aria-label="Highlight">',
    ...Object.entries(MODES).map(
      ([k, m]) => `      <button type="button" class="qi-chip" data-mode="${k}" aria-pressed="false">${m.label}</button>`,
    ),
    '    </div>',
    '  </div>',
    '  <div class="qi-sov__stage"></div>',
    '  <p class="qi-status qi-status--3 qi-sov__status" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('');

  const stage = node.querySelector('.qi-sov__stage');
  const statusEl = node.querySelector('.qi-sov__status');
  const chips = node.querySelectorAll('[data-mode]');
  let mode = 'all';
  let isNarrow = null;

  function render() {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.mode === mode)));
    stage.querySelectorAll('[data-path]').forEach((g) => {
      const p = g.getAttribute('data-path');
      g.classList.toggle('is-dim', mode !== 'all' && p !== 'b' && p !== mode);
    });
    statusEl.textContent = MODES[mode].text;
  }

  function layout() {
    const n = node.clientWidth > 0 && node.clientWidth < NARROW_PX;
    if (n === isNarrow) return;
    isNarrow = n;
    stage.innerHTML = figure(n ? 'narrow' : 'wide', 'class="qi-svg"');
    render();
  }

  chips.forEach((c) =>
    c.addEventListener('click', () => {
      mode = c.dataset.mode === mode ? 'all' : c.dataset.mode;
      render();
    }),
  );

  layout();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(layout).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
