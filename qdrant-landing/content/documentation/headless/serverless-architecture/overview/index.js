/*
 * overview island: the parts of Qdrant Serverless, and how a write and a query
 * travel through them (content/documentation/serverless/architecture.md).
 *
 * Five parts: the application, the API, write processing, search workers, and
 * object storage. Four buttons pick a request type (a write with wait=false, a
 * write with wait=true, a read on a warm collection, a read on a cold one), and
 * a dot travels along the arrows, one step at a time, with a caption per step.
 * Arrows are one-way and dots move with them. The step list under the caption
 * tells the same story without the animation.
 *
 * In the background, whatever request type is selected, every search worker
 * checks object storage for changes to the collections it holds, every few
 * seconds and on its own timer (the dashed, double-ended arrows). The worker
 * that holds "your collection" only checks while the collection is warm. A
 * write with wait=false becomes searchable on that worker's next check; with
 * wait=true, the API asks the workers that hold the collection to load the
 * change right away, and answers once they have.
 *
 * The drawing deliberately leaves out how write processing is split into
 * services. Pause stops all motion, the background checks included; with
 * prefers-reduced-motion nothing moves and Step shows each step at once.
 *
 * Two compositions: a wide drawing, and a compact one for containers narrower
 * than NARROW_PX. Pure SVG + CSS on the shared island design system
 * (island.scss). `figure()` has no DOM dependency, so the static fallback can
 * be generated from the same drawing.
 */

const NARROW_PX = 600;
const SPEED = 0.32; // px of the wide drawing per ms along an arrow
const PAUSE = 650; // ms between steps
const CHECK_EVERY = 2600; // ms of unpaused time between a worker's checks
const NS = 'http://www.w3.org/2000/svg';

const LABEL =
  'Qdrant Serverless architecture. Your application sends requests to the API. The API passes writes to write processing, which records them in object storage before the call returns, then applies them to the collection and builds indexes in the background. The API routes queries to search workers, which load collection data from object storage into memory and a local disk cache, and return results through the API. Every search worker checks object storage every few seconds for changes to the collections it holds, and loads them.';

// ---------------------------------------------------------------------------
// Drawing

function box(id, x, y, w, h, name, sub, kind, small) {
  const cx = x + w / 2;
  return (
    `<g class="qi-saf__part qi-saf__k--${kind}" data-box="${id}">` +
    `<rect class="qi-saf__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    `<text class="qi-saf__name${small ? ' qi-saf__name--sm' : ''}" x="${cx}" y="${y + h / 2 - 3}" text-anchor="middle">${name}</text>` +
    `<text class="qi-label${small ? ' qi-saf__label--sm' : ''}" x="${cx}" y="${y + h / 2 + 15}" text-anchor="middle">${sub}</text>` +
    '</g>'
  );
}

// A search worker: its name, then a memory and a disk-cache strip. Worker 2
// holds "your collection" and starts warm; workers 1 and 3 hold other
// collections. `labels` is false in the narrow drawing, where strips are bare.
function worker(i, x, y, w, h, labels) {
  const state = i === 2 ? 'is-warm' : 'is-other';
  const sh = labels ? 30 : 28;
  const strip = (sy, text) =>
    `<rect class="qi-saf__strip" x="${x + 6}" y="${sy}" width="${w - 12}" height="${sh}" rx="4"/>` +
    (labels ? `<text class="qi-label" x="${x + w / 2}" y="${sy + 19}" text-anchor="middle">${text}</text>` : '');
  return (
    `<g class="qi-saf__part qi-saf__worker qi-saf__k--read ${state}" data-box="worker${i}">` +
    `<rect class="qi-saf__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    `<text class="qi-saf__name ${labels ? 'qi-saf__name--sm' : 'qi-saf__name--xs'}" x="${x + w / 2}" y="${y + 19}" text-anchor="middle">worker</text>` +
    strip(y + 28, 'memory') +
    strip(y + 34 + sh, 'disk') +
    '</g>'
  );
}

// `orient`: the check arrows have a head at both ends, so their marker turns
// around at the start; the others only use marker-end.
function marker(id, fill, orient = 'auto') {
  return (
    `<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="${orient}">` +
    `<path class="qi-saf__head ${fill}" d="M0 0 L10 5 L0 10 z"/></marker>`
  );
}

const pathD = (pts) => 'M' + pts.map((p) => p.join(' ')).join(' L');

// One-way arrows, drawn in the direction requests and data travel. Each
// layout gives the same ids, so the flows work on both.
// [id, points, label x, label y, label, anchor]
const WIDE = {
  size: [960, 520],
  edges: [
    [
      'request',
      [
        [468, 68],
        [468, 118],
      ],
      460,
      98,
      'request',
      'end',
    ],
    [
      'response',
      [
        [492, 120],
        [492, 70],
      ],
      500,
      98,
      'response',
      'start',
    ],
    [
      'route',
      [
        [410, 140],
        [259, 140],
        [259, 260],
      ],
      335,
      132,
      'route',
      'middle',
    ],
    [
      'results',
      [
        [271, 262],
        [271, 156],
        [408, 156],
      ],
      340,
      172,
      'results',
      'middle',
    ],
    [
      'write',
      [
        [550, 140],
        [698, 140],
        [698, 248],
      ],
      620,
      132,
      'write',
      'middle',
    ],
    [
      'ack',
      [
        [672, 250],
        [672, 156],
        [552, 156],
      ],
      612,
      172,
      'reply',
      'middle',
    ],
    [
      'load',
      [
        [265, 440],
        [265, 368],
      ],
      255,
      422,
      'load',
      'end',
    ],
    [
      'record',
      [
        [610, 366],
        [610, 438],
      ],
      616,
      408,
      'record',
      'start',
    ],
    [
      'apply',
      [
        [700, 366],
        [700, 438],
      ],
      706,
      408,
      'apply',
      'start',
    ],
    [
      'index',
      [
        [780, 366],
        [780, 438],
      ],
      786,
      408,
      'index',
      'start',
    ],
  ],
  // Worker 1's arrow sits on its outer side, clear of the "your collection" label.
  checks: [
    [
      [131, 439],
      [131, 367],
    ],
    [
      [297, 439],
      [297, 367],
    ],
    [
      [399, 439],
      [399, 367],
    ],
  ],
  checkLabel: [405, 422, 'start'],
  target: [255, 383, 'end'],
  speed: 1,
  draw: () =>
    `<rect class="qi-saf__frame" x="100" y="226" width="330" height="168" rx="10"/>` +
    `<text class="qi-saf__frame-label" x="112" y="248">Search workers</text>` +
    box('app', 410, 12, 140, 56, 'Application', 'your client', 'neutral') +
    box('api', 410, 120, 140, 56, 'API', 'one endpoint', 'neutral') +
    worker(1, 117, 262, 92, 104, true) +
    worker(2, 219, 262, 92, 104, true) +
    worker(3, 321, 262, 92, 104, true) +
    box('write', 530, 250, 310, 116, 'Write processing', 'records, applies, indexes', 'write') +
    box('store', 100, 440, 740, 64, 'Object storage', 'all collections', 'store'),
};

const NARROW = {
  size: [400, 520],
  edges: [
    [
      'request',
      [
        [192, 60],
        [192, 102],
      ],
      184,
      86,
      'request',
      'end',
    ],
    [
      'response',
      [
        [208, 104],
        [208, 62],
      ],
      216,
      86,
      'response',
      'start',
    ],
    [
      'route',
      [
        [130, 126],
        [91, 126],
        [91, 230],
      ],
      null,
    ],
    [
      'results',
      [
        [103, 232],
        [103, 140],
        [128, 140],
      ],
      null,
    ],
    [
      'write',
      [
        [270, 126],
        [304, 126],
        [304, 220],
      ],
      null,
    ],
    [
      'ack',
      [
        [290, 222],
        [290, 140],
        [272, 140],
      ],
      null,
    ],
    [
      'load',
      [
        [97, 440],
        [97, 330],
      ],
      null,
    ],
    [
      'record',
      [
        [240, 328],
        [240, 438],
      ],
      245,
      392,
      'record',
      'start',
    ],
    [
      'apply',
      [
        [297, 328],
        [297, 438],
      ],
      302,
      392,
      'apply',
      'start',
    ],
    [
      'index',
      [
        [354, 328],
        [354, 438],
      ],
      359,
      392,
      'index',
      'start',
    ],
  ],
  checks: [
    [
      [30, 439],
      [30, 331],
    ],
    [
      [110, 439],
      [110, 331],
    ],
    [
      [164, 439],
      [164, 331],
    ],
  ],
  checkLabel: null,
  target: [97, 350, 'middle'],
  speed: 400 / 960,
  draw: () =>
    `<rect class="qi-saf__frame" x="10" y="190" width="185" height="176" rx="10"/>` +
    `<text class="qi-saf__frame-label" x="20" y="210">Search workers</text>` +
    box('app', 130, 8, 140, 52, 'Application', 'your client', 'neutral', true) +
    box('api', 130, 104, 140, 52, 'API', 'one endpoint', 'neutral', true) +
    worker(1, 18, 232, 50, 96, false) +
    worker(2, 72, 232, 50, 96, false) +
    worker(3, 126, 232, 50, 96, false) +
    box('write', 205, 222, 185, 106, 'Write processing', 'record, apply, index', 'write', true) +
    box('store', 10, 440, 380, 56, 'Object storage', 'all collections', 'store', true),
};

function edgeSvg([id, pts, lx, ly, text, anchor]) {
  return (
    `<g class="qi-saf__edge-g" data-edge="${id}">` +
    `<path class="qi-saf__edge" data-path="${id}" d="${pathD(pts)}" marker-end="url(#qi-saf-head)"/>` +
    (text
      ? `<text class="qi-label qi-saf__edge-label" x="${lx}" y="${ly}" text-anchor="${anchor}">${text}</text>`
      : '') +
    '</g>'
  );
}

/** SVG markup for one composition: 'wide' or 'narrow'. No DOM needed. */
export function figure(layout = 'wide', attrs = '') {
  const L = layout === 'narrow' ? NARROW : WIDE;
  const [w, h] = L.size;
  const checks =
    '<g class="qi-saf__checks">' +
    L.checks
      .map(
        (pts, i) =>
          `<path class="qi-saf__check" data-path="check${i + 1}" d="${pathD(pts)}" marker-start="url(#qi-saf-check)" marker-end="url(#qi-saf-check)"/>`,
      )
      .join('') +
    (L.checkLabel
      ? `<text class="qi-label qi-saf__check-label" x="${L.checkLabel[0]}" y="${L.checkLabel[1]}" text-anchor="${L.checkLabel[2]}">checks for changes</text>`
      : '') +
    '</g>';
  return (
    `<svg ${attrs} viewBox="0 0 ${w} ${h}" role="img" aria-label="${LABEL}">` +
    '<g class="qi-saf__drawing">' +
    '<defs>' +
    marker('qi-saf-head', 'qi-saf__head--edge') +
    marker('qi-saf-head-write', 'qi-saf__head--write') +
    marker('qi-saf-head-read', 'qi-saf__head--read') +
    marker('qi-saf-check', 'qi-saf__head--check', 'auto-start-reverse') +
    '</defs>' +
    L.draw() +
    L.edges.map(edgeSvg).join('') +
    checks +
    `<text class="qi-saf__target-label" x="${L.target[0]}" y="${L.target[1]}" text-anchor="${L.target[2]}">your collection</text>` +
    '<g class="qi-saf__bgdots"></g><g class="qi-saf__dots"></g>' +
    '</g></svg>'
  );
}

// ---------------------------------------------------------------------------
// Flows
//
// A step: caption (text), entry in the step list (list), arrows to light up
// (edges), dots that travel at once (moves), and optional effects: hot (boxes
// to emphasize), busy (worker 2 pulses), wait (ms to hold), warmAfter
// (worker 2 becomes warm), awaitCheck (wait for worker 2's next check), bg
// (a background step, drawn fainter).
// A move: segs (arrow ids, followed in order), tag next to the dot, reply
// (hollow dot), bg (faint dot), slow (duration factor).

const BG_INDEX = {
  text: 'Later, in the background, the new points are indexed: the HNSW index and quantized vectors are built, and the indexed segment is written to object storage. Search workers pick those up on a later check too.',
  list: 'Later: the new points are indexed in the background',
  edges: ['index'],
  moves: [{ segs: ['index'], tag: 'index', bg: true }],
  hot: ['write'],
  bg: true,
};

const FLOWS = {
  writeFalse: {
    label: 'Write, wait=false',
    kind: 'write',
    warm: true,
    steps: [
      {
        text: 'Your application sends an upsert with <code>wait=false</code>.',
        list: 'Send an upsert',
        edges: ['request'],
        moves: [{ segs: ['request'], tag: 'upsert' }],
      },
      {
        text: 'The API passes the write to write processing.',
        list: 'Pass the write to write processing',
        edges: ['write'],
        moves: [{ segs: ['write'], tag: 'upsert' }],
      },
      {
        text: 'The write is recorded in object storage, together with other writes to the same collection that arrive at the same moment.',
        list: 'Record the write in object storage',
        edges: ['record'],
        hot: ['write'],
        moves: [{ segs: ['record'], tag: 'record' }],
      },
      {
        text: 'Once the write is recorded, the call returns. The write isn’t applied yet: after the call has returned, it’s applied to the collection’s segments in object storage.',
        list: 'The call returns; the write is applied',
        edges: ['ack', 'response', 'apply'],
        hot: ['write'],
        moves: [
          { segs: ['ack', 'response'], tag: 'acknowledged', reply: true },
          { segs: ['apply'], tag: 'apply' },
        ],
      },
      {
        text: 'Search workers check object storage every few seconds for changes to the collections they hold. On its next check, the worker that holds the collection finds the change and loads it. From now on, the points are searchable.',
        list: 'On the next check, the change is loaded: searchable',
        edges: [],
        moves: [],
        awaitCheck: true,
      },
      BG_INDEX,
    ],
  },
  waitTrue: {
    label: 'Write, wait=true',
    kind: 'write',
    warm: true,
    steps: [
      {
        text: 'Your application sends an upsert with <code>wait=true</code>.',
        list: 'Send an upsert',
        edges: ['request'],
        moves: [{ segs: ['request'], tag: 'upsert' }],
      },
      {
        text: 'The API passes the write to write processing.',
        list: 'Pass the write to write processing',
        edges: ['write'],
        moves: [{ segs: ['write'], tag: 'upsert' }],
      },
      {
        text: 'The write is recorded in object storage. The call keeps waiting.',
        list: 'Record the write in object storage',
        edges: ['record'],
        hot: ['write'],
        moves: [{ segs: ['record'], tag: 'record' }],
      },
      {
        text: 'The write is applied to the collection’s segments in object storage. The call is still waiting.',
        list: 'Apply the write',
        edges: ['apply'],
        hot: ['write'],
        moves: [{ segs: ['apply'], tag: 'apply' }],
      },
      {
        text: 'Write processing confirms to the API that the write is applied. The call is still waiting.',
        list: 'Confirm that the write is applied',
        edges: ['ack'],
        moves: [{ segs: ['ack'], tag: 'applied' }],
      },
      {
        text: 'The API asks the search workers that hold the collection to load the change now, instead of at their next check.',
        list: 'Ask the search workers to load the change now',
        edges: ['route'],
        moves: [{ segs: ['route'], tag: 'reload' }],
      },
      {
        text: 'The search workers load the change from object storage.',
        list: 'Search workers load the change',
        edges: ['load'],
        moves: [{ segs: ['load'], tag: 'change' }],
        busy: true,
      },
      {
        text: 'The search workers report back to the API that they have loaded the change.',
        list: 'Search workers report back',
        edges: ['results'],
        moves: [{ segs: ['results'], tag: 'loaded' }],
      },
      {
        text: 'Only now does the call return, and the points are searchable. The exception: when new points have to wait for indexing under a heavy write load, the call doesn’t complete. It waits, then returns <code>wait_timeout</code> or a timeout error, even though the write is stored.',
        list: 'The call returns: searchable',
        edges: ['response'],
        moves: [{ segs: ['response'], tag: 'completed', reply: true }],
      },
      BG_INDEX,
    ],
  },
  readWarm: {
    label: 'Read, warm collection',
    kind: 'read',
    warm: true,
    steps: [
      {
        text: 'Your application sends a query.',
        list: 'Send a query',
        edges: ['request'],
        moves: [{ segs: ['request'], tag: 'query' }],
      },
      {
        text: 'The API routes the query to a search worker that has the collection loaded.',
        list: 'Route to a worker that has it loaded',
        edges: ['route'],
        moves: [{ segs: ['route'], tag: 'query' }],
      },
      {
        text: 'The worker runs the query, mostly from its memory and local disk cache. Data it hasn’t cached yet is read from object storage.',
        list: 'Run the query, mostly from memory and disk cache',
        edges: [],
        moves: [],
        busy: true,
        wait: 1400,
      },
      {
        text: 'The results return to your application.',
        list: 'Return the results',
        edges: ['results', 'response'],
        moves: [{ segs: ['results', 'response'], tag: 'results', reply: true }],
      },
    ],
  },
  readCold: {
    label: 'Read, cold collection',
    kind: 'read',
    warm: false,
    steps: [
      {
        text: 'Your application queries a collection that hasn’t been queried for a while. No search worker has it loaded.',
        list: 'Send a query to an idle collection',
        edges: ['request'],
        moves: [{ segs: ['request'], tag: 'query' }],
      },
      {
        text: 'The API routes the query to a search worker.',
        list: 'Route to a search worker',
        edges: ['route'],
        moves: [{ segs: ['route'], tag: 'query' }],
      },
      {
        text: 'The worker first loads what the query needs from object storage into its memory and local disk cache. This is the extra time a cold query takes.',
        list: 'Load the collection from object storage (slower)',
        edges: ['load'],
        moves: [{ segs: ['load'], tag: 'collection data', slow: 6 }],
        warmAfter: true,
      },
      {
        text: 'The worker runs the query. The collection is warm again.',
        list: 'Run the query',
        edges: [],
        moves: [],
        busy: true,
        wait: 1000,
      },
      {
        text: 'The results return to your application. Later queries find the collection warm, until it goes unqueried for a while again.',
        list: 'Return the results',
        edges: ['results', 'response'],
        moves: [{ segs: ['results', 'response'], tag: 'results', reply: true }],
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Island

export function mount(node) {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  node.classList.add('qi-saf');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls">',
    '    <div class="qi-group" role="group" aria-label="Request type">',
    ...Object.entries(FLOWS).map(
      ([k, f]) =>
        `      <button type="button" class="qi-chip" data-flow="${k}" aria-pressed="false"><span class="qi-chip__swatch qi-saf__k--${f.kind}"></span>${f.label}</button>`,
    ),
    '    </div>',
    '    <div class="qi-group" role="group" aria-label="Playback">',
    '      <button type="button" class="qi-chip" data-act="play">Pause</button>',
    '      <button type="button" class="qi-chip" data-act="step">Step ›</button>',
    '      <button type="button" class="qi-chip" data-act="replay">Replay</button>',
    '    </div>',
    '  </div>',
    '  <div class="qi-saf__stage"></div>',
    '  <div class="qi-saf__below">',
    '    <p class="qi-status qi-saf__status" role="status" aria-live="polite"></p>',
    '    <div class="qi-saf__scale">not to scale</div>',
    '    <ol class="qi-saf__steps"></ol>',
    '  </div>',
    '</div>',
  ].join('');

  const $ = (s) => node.querySelector(s);
  const stage = $('.qi-saf__stage');
  const statusEl = $('.qi-saf__status');
  const listEl = $('.qi-saf__steps');
  const playBtn = $('[data-act="play"]');
  const stepBtn = $('[data-act="step"]');

  // `playing` is the motion switch for everything, background checks included.
  let flowKey = 'writeFalse';
  let stepIdx = -1;
  let playing = !reduced;
  let run = 0; // bumped to cancel whatever is in flight
  let loopToken = -1;
  let pendingChange = null; // resolves the step waiting for worker 2's next check
  let isNarrow = null;
  let speed = SPEED;

  const pathOf = (id) => stage.querySelector(`[data-path="${id}"]`);
  const target = () => stage.querySelector('[data-box="worker2"]');
  const dotsEl = () => stage.querySelector('.qi-saf__dots');
  const place = (g, p) => g.setAttribute('transform', `translate(${p.x} ${p.y})`);

  function setWarm(on) {
    target().classList.toggle('is-warm', on);
    stage.querySelector('.qi-saf__target-label').classList.toggle('is-shown', on);
  }

  function flashTarget() {
    const t = target();
    t.classList.remove('is-busy');
    void t.getBBox(); // restart the CSS animation
    t.classList.add('is-busy');
  }

  function setStepView(s) {
    const on = s ? s.edges : [];
    const head = `url(#qi-saf-head-${FLOWS[flowKey].kind})`;
    stage.querySelectorAll('.qi-saf__edge-g').forEach((g) => {
      const lit = on.includes(g.dataset.edge);
      g.classList.toggle('is-on', lit);
      g.querySelector('path').setAttribute('marker-end', lit ? head : 'url(#qi-saf-head)');
    });
    stage.querySelectorAll('[data-box]').forEach((b) => b.classList.remove('is-hot', 'is-busy'));
    ((s && s.hot) || []).forEach((b) => stage.querySelector(`[data-box="${b}"]`).classList.add('is-hot'));
  }

  function renderList() {
    const f = FLOWS[flowKey];
    listEl.innerHTML = f.steps
      .map((s, i) => {
        const cls = [i === stepIdx ? 'is-now' : i < stepIdx ? 'is-done' : '', s.bg ? 'is-bg' : ''].join(' ').trim();
        return `<li data-i="${i}"${cls ? ` class="${cls}"` : ''}>${s.list}</li>`;
      })
      .join('');
  }

  // Resolves after `ms` of unpaused time, or as soon as the run changes.
  function sleep(ms, token) {
    return new Promise((resolve) => {
      let left = ms;
      let last = performance.now();
      (function tick(now) {
        if (token !== run) return resolve(false);
        if (playing) left -= now - last;
        last = now;
        if (left <= 0) return resolve(true);
        requestAnimationFrame(tick);
      })(last);
    });
  }

  // Moves g along path from length a to length b in dur ms of unpaused time.
  // `alive` stops it early (a cancelled run or a re-rendered drawing).
  function travel(g, path, a, b, dur, alive) {
    return new Promise((resolve) => {
      let t = 0;
      let last = performance.now();
      (function frame(now) {
        if (!alive()) return resolve(false);
        if (playing) t += now - last;
        last = now;
        const k = Math.min(1, t / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        place(g, path.getPointAtLength(a + (b - a) * e));
        if (k < 1) requestAnimationFrame(frame);
        else resolve(true);
      })(last);
    });
  }

  function makeDot(parent, cls, r, tag) {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', cls);
    g.innerHTML = `<circle r="${r}"/>` + (tag ? `<text x="14" y="-12">${tag}</text>` : '');
    parent.appendChild(g);
    return g;
  }

  async function animateMove(move, token, instant) {
    const f = FLOWS[flowKey];
    const cls = `qi-saf__dot qi-saf__k--${f.kind}${move.reply ? ' is-reply' : ''}${move.bg ? ' is-bg' : ''}`;
    const g = makeDot(dotsEl(), cls, 9, move.tag);
    for (const id of move.segs) {
      const path = pathOf(id);
      const L = path.getTotalLength();
      if (instant) {
        place(g, path.getPointAtLength(L));
        continue;
      }
      const ok = await travel(g, path, 0, L, (L / speed) * (move.slow || 1), () => token === run);
      if (!ok) return;
    }
  }

  async function doStep(i, token, instant) {
    const f = FLOWS[flowKey];
    const s = f.steps[i];
    stepIdx = i;
    dotsEl().innerHTML = '';
    statusEl.innerHTML = s.text;
    setStepView(s);
    renderList();
    syncButtons();
    await Promise.all(s.moves.map((m) => animateMove(m, token, instant)));
    if (token !== run) return;
    if (s.awaitCheck) {
      if (instant || !playing) {
        // Step or reduced motion: show the outcome of the next check at once.
        const path = pathOf('check2');
        place(
          makeDot(dotsEl(), 'qi-saf__dot qi-saf__k--read', 9, 'change'),
          path.getPointAtLength(path.getTotalLength()),
        );
        flashTarget();
      } else {
        await new Promise((resolve) => {
          pendingChange = resolve;
        });
      }
      if (token !== run) return;
    }
    if (s.warmAfter) setWarm(true);
    if (s.busy) flashTarget();
    if (s.wait && !instant) await sleep(s.wait, token);
  }

  async function autoplay(token) {
    loopToken = token;
    const f = FLOWS[flowKey];
    while (token === run && stepIdx < f.steps.length - 1) {
      if (!playing) {
        await sleep(60, token);
        continue;
      }
      await doStep(stepIdx + 1, token, false);
      if (token !== run) return;
      if (stepIdx < f.steps.length - 1) await sleep(PAUSE, token);
    }
    if (token === run) syncButtons();
  }

  function releasePending() {
    if (pendingChange) {
      const r = pendingChange;
      pendingChange = null;
      r();
    }
  }

  function syncButtons() {
    const done = stepIdx >= FLOWS[flowKey].steps.length - 1;
    playBtn.textContent = playing ? 'Pause' : 'Play';
    playBtn.disabled = reduced;
    stepBtn.disabled = done;
    node
      .querySelectorAll('[data-flow]')
      .forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.flow === flowKey)));
  }

  function start(key, autoplayIt) {
    run++;
    releasePending();
    flowKey = key;
    stepIdx = -1;
    dotsEl().innerHTML = '';
    setStepView(null);
    setWarm(FLOWS[key].warm);
    stage.dataset.kind = FLOWS[key].kind;
    statusEl.innerHTML = reduced
      ? 'Use <b>Step</b> to follow the request one step at a time.'
      : 'Pick a request type to follow it through the diagram.';
    renderList();
    playing = (autoplayIt || playing) && !reduced;
    syncButtons();
    if (playing) autoplay(run);
  }

  // Shows step i at once, holding there (Step, a click in the step list, or a
  // re-rendered drawing).
  async function jumpTo(i) {
    run++;
    releasePending();
    const token = run;
    playing = false;
    const f = FLOWS[flowKey];
    setWarm(f.warm || f.steps.slice(0, i).some((s) => s.warmAfter));
    await doStep(i, token, true);
    syncButtons();
  }

  // ---- background checks -------------------------------------------------

  // One check, a round trip: a small hollow dot goes from worker w down to
  // object storage and back. If a step is waiting for worker 2 to pick up an
  // applied write, it comes back as a solid "change" dot.
  async function checkPulse(w) {
    const wk = stage.querySelector(`[data-box="worker${w}"]`);
    // A worker only checks the collections it holds; cold collections aren't checked.
    if (!wk.classList.contains('is-warm') && !wk.classList.contains('is-other')) return;
    const svg = stage.firstElementChild;
    const alive = () => stage.firstElementChild === svg;
    const path = pathOf('check' + w);
    const L = path.getTotalLength();
    const g = makeDot(stage.querySelector('.qi-saf__bgdots'), 'qi-saf__bgdot', 4);
    const down = await travel(g, path, L, 0, 600, alive);
    const change = w === 2 && down ? pendingChange : null;
    if (!change) {
      if (down) await travel(g, path, 0, L, 600, alive);
      g.remove();
      return;
    }
    pendingChange = null;
    g.remove();
    const c = makeDot(dotsEl(), 'qi-saf__dot qi-saf__k--read', 9, 'change');
    await travel(c, path, 0, L, L / speed, alive);
    flashTarget();
    change();
  }

  // Each worker runs on its own timer, so the checks are staggered.
  const since = [CHECK_EVERY * 0.45, CHECK_EVERY - 600, CHECK_EVERY * 0.15];
  let lastTick = performance.now();
  (function ticker(now) {
    if (playing && !reduced) {
      since.forEach((s, i) => {
        since[i] = s + (now - lastTick);
        if (since[i] >= CHECK_EVERY) {
          since[i] = 0;
          checkPulse(i + 1);
        }
      });
    }
    lastTick = now;
    if (node.isConnected) requestAnimationFrame(ticker);
  })(lastTick);

  // ---- events and layout ---------------------------------------------------

  node.querySelectorAll('[data-flow]').forEach((c) => c.addEventListener('click', () => start(c.dataset.flow, true)));
  playBtn.addEventListener('click', () => {
    playing = !playing;
    syncButtons();
    // After Step or a jump no loop is running: continue from the current step.
    if (playing && loopToken !== run) {
      run++;
      autoplay(run);
    }
  });
  stepBtn.addEventListener('click', () => {
    if (stepIdx < FLOWS[flowKey].steps.length - 1) jumpTo(stepIdx + 1);
  });
  $('[data-act="replay"]').addEventListener('click', () => start(flowKey, true));
  listEl.addEventListener('click', (ev) => {
    const li = ev.target.closest('li');
    if (li) jumpTo(Number(li.dataset.i));
  });

  function layout() {
    const n = node.clientWidth > 0 && node.clientWidth < NARROW_PX;
    if (n === isNarrow) return;
    const first = isNarrow === null;
    isNarrow = n;
    speed = SPEED * (n ? NARROW.speed : WIDE.speed);
    stage.innerHTML = figure(n ? 'narrow' : 'wide', 'class="qi-svg"');
    stage.dataset.kind = FLOWS[flowKey].kind;
    if (first) start(flowKey, !reduced);
    else if (stepIdx >= 0) jumpTo(stepIdx);
    else start(flowKey, false);
  }

  layout();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(layout).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
