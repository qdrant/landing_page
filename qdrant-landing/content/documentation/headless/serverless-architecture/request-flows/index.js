/*
 * request-flows island: what happens to a write and to a query on Qdrant
 * Serverless (content/documentation/serverless/architecture.md).
 *
 * Five flows, picked with chips: a write with wait=false, a write with
 * wait=true, background indexing, a query on a warm collection, and a query
 * on a cold one. Each is a sequence diagram you step through. The stepper
 * pattern follows headless/serverless/search-flow.
 *
 * What the steps describe, from qdrant/qdrant-serverless:
 *   - the API records a write in a write-ahead log (WAL) before it answers,
 *     wait=false included, then notifies the updater, which applies writes
 *     from the WAL (crates/ingest-service/README.md);
 *   - with wait=true it also waits for the updater to apply the write and has
 *     the search workers reload the collection (search-engine/README.md,
 *     "Live reload loop");
 *   - the updater asks the indexer to index new points; search workers poll
 *     object storage for changes and load the indexed segment;
 *   - a search worker releases an idle collection, and the next query loads
 *     it again from object storage.
 *
 * Pure SVG + CSS on the shared island design system (island.scss). Wide
 * containers draw a sequence diagram; narrow ones list the same steps.
 * `figure()` has no DOM dependency, so the static fallback can be generated
 * from the same drawing.
 */

const NARROW_PX = 640;
const VB_W = 1092;
const HEAD_H = 56;
const ROW_H = 52;
const TOP = HEAD_H + 40;

const ACTORS = [
  { id: 'client', name: 'Client', sub: 'your application', x: 78 },
  { id: 'api', name: 'API', sub: 'space endpoint', x: 234 },
  { id: 'wal', name: 'WAL', sub: 'write-ahead log', x: 390 },
  { id: 'worker', name: 'Search worker', sub: 'loads on demand', x: 546 },
  { id: 'storage', name: 'Object storage', sub: 'all collections', x: 702 },
  { id: 'updater', name: 'Updater', sub: 'applies writes', x: 858 },
  { id: 'indexer', name: 'Indexer', sub: 'builds indexes', x: 1014 },
];
const A = Object.fromEntries(ACTORS.map((a) => [a.id, a]));

const FLOWS = {
  write: {
    label: 'Write, wait=false',
    overview:
      'A write with <code>wait=false</code> returns once it is recorded in the write-ahead log. It becomes searchable after the updater applies it and the search workers load the change. Step through it.',
    steps: [
      { from: 'client', to: 'api', label: 'upsert', text: 'The client sends an upsert with <code>wait=false</code>.' },
      { from: 'api', to: 'wal', label: 'record', text: 'The API records the write in the write-ahead log (WAL), batched with other writes to the same collection that arrive at the same moment.' },
      { from: 'api', to: 'updater', label: 'notify', text: 'The API notifies the updater that the collection has writes to apply.' },
      { from: 'api', to: 'client', label: 'acknowledged', ret: true, text: 'The client gets its response. The write is recorded, but not searchable yet.' },
      { from: 'updater', to: 'storage', label: 'apply', text: "The updater applies the writes from the WAL to the collection's segments in object storage." },
      { from: 'worker', to: 'storage', label: 'load changes', text: 'Search workers that hold the collection check object storage for changes regularly and load them. From now on, the points are searchable.' },
    ],
  },
  wait: {
    label: 'Write, wait=true',
    overview:
      'A write with <code>wait=true</code> returns only after the update is applied and the search workers have loaded it. Step through it.',
    steps: [
      { from: 'client', to: 'api', label: 'upsert', text: 'The client sends an upsert with <code>wait=true</code>.' },
      { from: 'api', to: 'wal', label: 'record', text: 'The API records the write in the WAL.' },
      { from: 'api', to: 'updater', label: 'notify', text: 'The API notifies the updater that the collection has writes to apply.' },
      { from: 'updater', to: 'storage', label: 'apply', text: "The updater applies the write from the WAL to the collection's segments in object storage." },
      { from: 'updater', to: 'api', label: 'applied', ret: true, text: 'The updater confirms that the write is applied.' },
      { from: 'api', to: 'worker', label: 'reload', text: 'The API asks the search workers that hold the collection to load the change now, instead of at their next check.' },
      { from: 'worker', to: 'storage', label: 'load changes', text: 'The search workers load the change from object storage.' },
      { from: 'api', to: 'client', label: 'completed', ret: true, text: 'The client gets its response, and the points are searchable. Points deferred until they are indexed are the exception.' },
    ],
  },
  index: {
    label: 'Indexing',
    overview:
      'New points go into a segment without a vector index. Indexing runs in the background, separate from writes and from search. Step through it.',
    steps: [
      { from: 'updater', to: 'indexer', label: 'index new points', text: 'Once enough new points have built up, the updater asks the indexer to index them.' },
      { from: 'indexer', to: 'storage', label: 'read segment', text: 'The indexer reads the segment that holds the new points.' },
      { from: 'indexer', to: 'storage', label: 'write indexed segment', text: 'It builds the HNSW index and quantized vectors, and writes the indexed segment to object storage. Searches keep using the old segment meanwhile.' },
      { from: 'worker', to: 'storage', label: 'load changes', text: 'Search workers load the indexed segment on their next check. Points that were deferred until indexing become searchable now.' },
    ],
  },
  warm: {
    label: 'Search, warm',
    overview:
      "A collection that a search worker has loaded is warm. Queries on it are served from the worker's memory and disk cache. Step through it.",
    steps: [
      { from: 'client', to: 'api', label: 'query', text: 'The client sends a query.' },
      { from: 'api', to: 'worker', label: 'route', text: 'The API routes the query to a search worker that has the collection loaded. Queries on a collection keep going to the same few workers.' },
      { from: 'worker', to: 'api', label: 'results', ret: true, text: 'The worker runs the query from its memory and disk cache, without a round trip to object storage.' },
      { from: 'api', to: 'client', label: 'results', ret: true, text: 'The client gets its results.' },
    ],
  },
  cold: {
    label: 'Search, cold',
    overview:
      'A collection that has not been queried for a while is released from the cache. The next query loads it from object storage first, so it takes longer. Step through it.',
    steps: [
      { from: 'client', to: 'api', label: 'query', text: 'The client sends a query to a collection that has been idle.' },
      { from: 'api', to: 'worker', label: 'route', text: 'The API routes the query to a search worker. No worker has the collection loaded.' },
      { from: 'worker', to: 'storage', label: 'load collection', text: 'The worker loads what the query needs from object storage into its memory and disk cache. This is the extra time a cold query takes.' },
      { from: 'storage', to: 'worker', label: 'collection data', ret: true, text: 'The data arrives, and the collection is warm again.' },
      { from: 'worker', to: 'api', label: 'results', ret: true, text: 'The worker runs the query.' },
      { from: 'api', to: 'client', label: 'results', ret: true, text: 'The client gets its results. Later queries find the collection warm, until it goes unused for a while again.' },
    ],
  },
};

// Every flow gets the height of the longest, so switching flows never
// reflows the page.
const MAX_STEPS = Math.max(...Object.values(FLOWS).map((f) => f.steps.length));
const FULL_H = TOP + MAX_STEPS * ROW_H;

const strip = (html) => html.replace(/<[^>]+>/g, '');

// The components a flow's steps go between.
const actorsIn = (f) => new Set(f.steps.flatMap((s) => [s.from, s.to]));

/**
 * SVG markup for one flow's sequence diagram. No DOM needed. With `fit`, the
 * height fits this flow instead of the longest one (for the static fallback).
 */
export function figure(flow = 'write', attrs = '', fit = false) {
  const f = FLOWS[flow];
  const VB_H = fit ? TOP + f.steps.length * ROW_H : FULL_H;
  const out = [];
  out.push(
    `<svg ${attrs} viewBox="0 0 ${VB_W} ${VB_H}" role="img" aria-label="${strip(f.label)}: a sequence diagram between the client, the API, the write-ahead log, a search worker, object storage, the updater, and the indexer.">`,
  );
  out.push('<defs>');
  ACTORS.forEach((a) => {
    out.push(
      `<marker id="qi-srf-head-${a.id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">` +
        `<path class="qi-srf__head qi-srf__c--${a.id}" d="M0 0L9 5L0 10Z"/></marker>`,
    );
  });
  out.push('</defs>');

  // Components that take no part in this flow are dimmed. The static fallback
  // keeps that; mount() also dims the ones outside the selected step.
  const used = actorsIn(f);
  ACTORS.forEach((a) => {
    const dim = used.has(a.id) ? '' : ' is-dim';
    out.push(`<line class="qi-srf__life${dim}" data-actor="${a.id}" x1="${a.x}" y1="${HEAD_H}" x2="${a.x}" y2="${VB_H - 8}"/>`);
    out.push(
      `<g class="qi-srf__actor qi-srf__c--${a.id}${dim}" data-actor="${a.id}">` +
        `<rect class="qi-srf__pill" x="${a.x - 74}" y="4" width="148" height="${HEAD_H - 8}" rx="6"/>` +
        `<text class="qi-srf__pill-name" x="${a.x}" y="25" text-anchor="middle">${a.name}</text>` +
        `<text class="qi-label" x="${a.x}" y="43" text-anchor="middle">${a.sub}</text></g>`,
    );
  });

  f.steps.forEach((s, i) => {
    const y = TOP + i * ROW_H;
    const x1 = A[s.from].x;
    const x2 = A[s.to].x;
    const dir = x2 > x1 ? 1 : -1;
    // The number sits on the same line as the label: badge, gap, text, centered as one unit.
    const unitW = 28 + s.label.length * 9.6;
    const startX = (x1 + x2) / 2 - unitW / 2;
    out.push(
      `<g class="qi-srf__msg qi-srf__c--${s.from}" data-step="${i}" tabindex="0" role="button" aria-label="Step ${i + 1}: ${s.label}">` +
        `<rect class="qi-srf__hit" x="${Math.min(x1, x2) - 8}" y="${y - 30}" width="${Math.abs(x2 - x1) + 16}" height="40" fill="transparent"/>` +
        `<line class="qi-srf__arrow${s.ret ? ' is-return' : ''}" x1="${x1 + dir * 6}" y1="${y}" x2="${x2 - dir * 6}" y2="${y}" marker-end="url(#qi-srf-head-${s.from})"/>` +
        `<circle class="qi-srf__num" cx="${startX + 11}" cy="${y - 13}" r="11"/>` +
        `<text class="qi-srf__num-text" x="${startX + 11}" y="${y - 9}" text-anchor="middle">${i + 1}</text>` +
        `<text class="qi-srf__msg-label" x="${startX + 28}" y="${y - 8}">${s.label}</text></g>`,
    );
  });
  out.push('</svg>');
  return out.join('');
}

function list(flow) {
  const f = FLOWS[flow];
  return (
    '<ol class="qi-srf__list">' +
    f.steps
      .map(
        (s, i) =>
          `<li><button type="button" class="qi-srf__step qi-srf__c--${s.from}" data-step="${i}">` +
          `<span class="qi-srf__badge">${i + 1}</span>` +
          `<span class="qi-srf__path"><b>${A[s.from].name}</b> to <b>${A[s.to].name}</b></span>` +
          `<code>${s.label}</code></button></li>`,
      )
      .join('') +
    '</ol>'
  );
}

export function mount(node) {
  node.classList.add('qi-srf');

  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls qi-controls--split">',
    '    <div class="qi-group" role="group" aria-label="Flow">',
    ...Object.entries(FLOWS).map(
      ([k, f]) => `      <button type="button" class="qi-chip" data-flow="${k}" aria-pressed="false">${f.label}</button>`,
    ),
    '    </div>',
    '    <div class="qi-group" role="group" aria-label="Step">',
    '      <button type="button" class="qi-chip qi-srf__prev">Previous</button>',
    '      <button type="button" class="qi-chip qi-srf__next">Next</button>',
    '    </div>',
    '  </div>',
    '  <div class="qi-srf__stage"></div>',
    '  <p class="qi-status qi-status--3 qi-srf__status" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('');

  const stage = node.querySelector('.qi-srf__stage');
  const statusEl = node.querySelector('.qi-srf__status');
  const prevBtn = node.querySelector('.qi-srf__prev');
  const nextBtn = node.querySelector('.qi-srf__next');
  const flowChips = node.querySelectorAll('[data-flow]');

  let flow = 'write';
  let step = null; // index into steps, or null for the overview
  let narrow = null;

  function draw() {
    node.dataset.layout = narrow ? 'column' : 'row';
    stage.innerHTML = narrow ? list(flow) : figure(flow, 'class="qi-svg qi-srf__svg"');
    stage.querySelectorAll('[data-step]').forEach((n) => {
      const i = Number(n.getAttribute('data-step'));
      const pick = () => select(step === i ? null : i);
      n.addEventListener('click', pick);
      if (!narrow) {
        n.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            pick();
          }
        });
      }
    });
    render();
  }

  function render() {
    const f = FLOWS[flow];
    flowChips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.flow === flow)));
    stage.querySelectorAll('[data-step]').forEach((n) => {
      const i = Number(n.getAttribute('data-step'));
      n.classList.toggle('is-active', step === i);
      n.classList.toggle('is-dim', step !== null && step !== i);
      n.setAttribute('aria-pressed', String(step === i));
    });
    // Light up the selected step's two components, or every component in the
    // flow when no step is selected.
    const lit = step === null ? actorsIn(f) : new Set([f.steps[step].from, f.steps[step].to]);
    stage.querySelectorAll('[data-actor]').forEach((n) => n.classList.toggle('is-dim', !lit.has(n.dataset.actor)));
    prevBtn.disabled = step === null;
    nextBtn.disabled = step === f.steps.length - 1;
    statusEl.innerHTML = step === null ? f.overview : `<b>Step ${step + 1} of ${f.steps.length}.</b> ${f.steps[step].text}`;
  }

  function select(i) {
    step = i;
    render();
  }

  flowChips.forEach((c) =>
    c.addEventListener('click', () => {
      if (c.dataset.flow === flow) return;
      flow = c.dataset.flow;
      step = null;
      draw();
    }),
  );
  prevBtn.addEventListener('click', () => select(step <= 0 ? null : step - 1));
  nextBtn.addEventListener('click', () => select(step === null ? 0 : step + 1));

  function layout() {
    const isNarrow = node.clientWidth > 0 && node.clientWidth < NARROW_PX;
    if (isNarrow === narrow) return;
    narrow = isNarrow;
    draw();
  }

  layout();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(layout).observe(node);

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
