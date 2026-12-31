/*
 * overview island: the parts of Qdrant Serverless, and how a write and a query
 * travel through them (content/documentation/serverless/architecture.md).
 *
 * Five parts: the application, the API, write processing, search workers, and
 * object storage. Four buttons pick a request type (a write with wait=false, a
 * write with wait=true, a read on a warm collection, a read on a cold one), and
 * a dot travels along the arrows, one step at a time. One caption per request
 * type summarizes the whole request and doesn't change between steps. Arrows
 * are one-way and dots move with them.
 *
 * In the background, whatever request type is selected, every search worker
 * checks object storage for changes to the collections it holds, every few
 * seconds and on its own timer (the dashed, double-ended arrows). The worker
 * that holds your collection only checks while the collection is warm. A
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

// The name sits in the vertical middle of the box: its baseline is the
// center plus half the cap height (about 0.35em).
function box(id, x, y, w, h, name, kind, small) {
  const size = small ? 13 : 15;
  return (
    `<g class="qi-saf__part qi-saf__k--${kind}" data-box="${id}">` +
    `<rect class="qi-saf__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
    `<text class="qi-saf__name${small ? ' qi-saf__name--sm' : ''}" x="${x + w / 2}" y="${Math.round(y + h / 2 + size * 0.35)}" text-anchor="middle">${name}</text>` +
    '</g>'
  );
}

// A search worker: a plain box, filled by state. Worker 2 holds your
// collection and starts warm; workers 1 and 3 hold other collections.
function worker(i, x, y, w, h) {
  const state = i === 2 ? 'is-warm' : 'is-other';
  return (
    `<g class="qi-saf__part qi-saf__worker qi-saf__k--read ${state}" data-box="worker${i}">` +
    `<rect class="qi-saf__box" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>` +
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
  // The drawing spans x 100-840 and y 12-384; the view crops to it with a
  // 12-unit margin, so it fills the island's width.
  view: [88, 0, 764, 396],
  edges: [
    [
      'request',
      [
        [468, 52],
        [468, 102],
      ],
      460,
      82,
      'request',
      'end',
    ],
    [
      'response',
      [
        [492, 104],
        [492, 54],
      ],
      500,
      82,
      'response',
      'start',
    ],
    [
      'route',
      [
        [410, 116],
        [259, 116],
        [259, 228],
      ],
      335,
      108,
      'route',
      'middle',
    ],
    [
      'results',
      [
        [271, 230],
        [271, 132],
        [408, 132],
      ],
      340,
      148,
      'results',
      'middle',
    ],
    [
      'write',
      [
        [550, 116],
        [698, 116],
        [698, 228],
      ],
      620,
      108,
      'write',
      'middle',
    ],
    [
      'ack',
      [
        [672, 230],
        [672, 132],
        [552, 132],
      ],
      612,
      148,
      'reply',
      'middle',
    ],
    [
      'load',
      [
        [265, 344],
        [265, 272],
      ],
      255,
      326,
      'load',
      'end',
    ],
    [
      'record',
      [
        [610, 270],
        [610, 342],
      ],
      616,
      312,
      'record',
      'start',
    ],
    [
      'apply',
      [
        [700, 270],
        [700, 342],
      ],
      706,
      312,
      'apply',
      'start',
    ],
    [
      'index',
      [
        [780, 270],
        [780, 342],
      ],
      786,
      312,
      'index',
      'start',
    ],
  ],
  checks: [
    [
      [195, 343],
      [195, 271],
    ],
    [
      [297, 343],
      [297, 271],
    ],
    [
      [399, 343],
      [399, 271],
    ],
  ],
  checkLabel: [405, 326, 'start'],
  speed: 1,
  draw: () =>
    `<rect class="qi-saf__frame" x="100" y="194" width="330" height="104" rx="10"/>` +
    `<text class="qi-saf__frame-label" x="112" y="216">Search workers</text>` +
    box('app', 410, 12, 140, 40, 'Application', 'neutral') +
    box('api', 410, 104, 140, 40, 'API', 'neutral') +
    worker(1, 117, 230, 92, 40) +
    worker(2, 219, 230, 92, 40) +
    worker(3, 321, 230, 92, 40) +
    box('write', 530, 230, 310, 40, 'Write processing', 'write') +
    box('store', 100, 344, 740, 40, 'Object storage', 'store'),
};

const NARROW = {
  view: [0, 0, 400, 372],
  edges: [
    [
      'request',
      [
        [192, 44],
        [192, 86],
      ],
      184,
      70,
      'request',
      'end',
    ],
    [
      'response',
      [
        [208, 88],
        [208, 46],
      ],
      216,
      70,
      'response',
      'start',
    ],
    [
      'route',
      [
        [130, 100],
        [91, 100],
        [91, 198],
      ],
      null,
    ],
    [
      'results',
      [
        [103, 200],
        [103, 114],
        [128, 114],
      ],
      null,
    ],
    [
      'write',
      [
        [270, 100],
        [304, 100],
        [304, 198],
      ],
      null,
    ],
    [
      'ack',
      [
        [290, 200],
        [290, 114],
        [272, 114],
      ],
      null,
    ],
    [
      'load',
      [
        [97, 312],
        [97, 238],
      ],
      null,
    ],
    [
      'record',
      [
        [240, 236],
        [240, 310],
      ],
      245,
      282,
      'record',
      'start',
    ],
    [
      'apply',
      [
        [297, 236],
        [297, 310],
      ],
      302,
      282,
      'apply',
      'start',
    ],
    [
      'index',
      [
        [354, 236],
        [354, 310],
      ],
      359,
      282,
      'index',
      'start',
    ],
  ],
  checks: [
    [
      [56, 311],
      [56, 237],
    ],
    [
      [110, 311],
      [110, 237],
    ],
    [
      [164, 311],
      [164, 237],
    ],
  ],
  checkLabel: null,
  speed: 400 / 960,
  draw: () =>
    `<rect class="qi-saf__frame" x="10" y="158" width="185" height="102" rx="10"/>` +
    `<text class="qi-saf__frame-label" x="20" y="178">Search workers</text>` +
    box('app', 130, 8, 140, 36, 'Application', 'neutral', true) +
    box('api', 130, 88, 140, 36, 'API', 'neutral', true) +
    worker(1, 18, 200, 50, 36) +
    worker(2, 72, 200, 50, 36) +
    worker(3, 126, 200, 50, 36) +
    box('write', 205, 200, 185, 36, 'Write processing', 'write', true) +
    box('store', 10, 312, 380, 36, 'Object storage', 'store', true),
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
    `<svg ${attrs} viewBox="${L.view.join(' ')}" role="img" aria-label="${LABEL}">` +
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
    '<g class="qi-saf__bgdots"></g><g class="qi-saf__dots"></g>' +
    '</g></svg>'
  );
}

// ---------------------------------------------------------------------------
// Flows
//
// A flow: button label, summary (its one caption), kind, warm (whether worker 2
// starts warm), and steps.
// A step: arrows to light up
// (edges), dots that travel at once (moves), and optional effects: hot (boxes
// to emphasize), busy (worker 2 pulses), wait (ms to hold), warmAfter
// (worker 2 becomes warm), awaitCheck (wait for worker 2's next check), bg
// (a background step, drawn fainter).
// A move: segs (arrow ids, followed in order), reply (hollow dot), bg (faint
// dot), slow (duration factor).

const BG_INDEX = {
  edges: ['index'],
  moves: [{ segs: ['index'], bg: true }],
  hot: ['write'],
  bg: true,
};

const FLOWS = {
  writeFalse: {
    label: 'Write, wait=false',
    summary:
      'Once a write is recorded in object storage, the call immediately returns. The write is then applied to the collection’s segments, and on their next check, a few seconds later, search workers load the change and the points become searchable. Indexing follows in the background.',
    kind: 'write',
    warm: true,
    steps: [
      {
        edges: ['request'],
        moves: [{ segs: ['request'] }],
      },
      {
        edges: ['write'],
        moves: [{ segs: ['write'] }],
      },
      {
        edges: ['record'],
        hot: ['write'],
        moves: [{ segs: ['record'] }],
      },
      {
        edges: ['ack', 'response', 'apply'],
        hot: ['write'],
        moves: [
          { segs: ['ack', 'response'], reply: true },
          { segs: ['apply'] },
        ],
      },
      {
        edges: [],
        moves: [],
        awaitCheck: true,
      },
      BG_INDEX,
    ],
  },
  waitTrue: {
    label: 'Write, wait=true',
    summary:
      'After a write is recorded and applied to the collection’s segments in object storage, the API asks the search workers that hold the collection to load the change. Once they report back, the call returns with the points searchable. Indexing follows in the background.',
    kind: 'write',
    warm: true,
    steps: [
      {
        edges: ['request'],
        moves: [{ segs: ['request'] }],
      },
      {
        edges: ['write'],
        moves: [{ segs: ['write'] }],
      },
      {
        edges: ['record'],
        hot: ['write'],
        moves: [{ segs: ['record'] }],
      },
      {
        edges: ['apply'],
        hot: ['write'],
        moves: [{ segs: ['apply'] }],
      },
      {
        edges: ['ack'],
        moves: [{ segs: ['ack'] }],
      },
      {
        edges: ['route'],
        moves: [{ segs: ['route'] }],
      },
      {
        edges: ['load'],
        moves: [{ segs: ['load'] }],
        busy: true,
      },
      {
        edges: ['results'],
        moves: [{ segs: ['results'] }],
      },
      {
        edges: ['response'],
        moves: [{ segs: ['response'], reply: true }],
      },
      BG_INDEX,
    ],
  },
  readWarm: {
    label: 'Read, warm collection',
    summary:
      'Your application sends a query, and the API routes it to a search worker that has the collection loaded. The worker runs it mostly from its memory and local disk cache, and the results return through the API.',
    kind: 'read',
    warm: true,
    steps: [
      {
        edges: ['request'],
        moves: [{ segs: ['request'] }],
      },
      {
        edges: ['route'],
        moves: [{ segs: ['route'] }],
      },
      {
        edges: ['results', 'response'],
        moves: [{ segs: ['results', 'response'], reply: true }],
      },
    ],
  },
  readCold: {
    label: 'Read, cold collection',
    summary:
      'Your application queries a collection that no search worker has loaded. The API routes the query to a worker, which first loads what it needs from object storage: the extra time a cold query takes. Then it runs the query, the results return, and the collection is warm again.',
    kind: 'read',
    warm: false,
    steps: [
      {
        edges: ['request'],
        moves: [{ segs: ['request'] }],
      },
      {
        edges: ['route'],
        moves: [{ segs: ['route'] }],
      },
      {
        edges: ['load'],
        moves: [{ segs: ['load'], slow: 6 }],
        warmAfter: true,
      },
      {
        edges: [],
        moves: [],
        busy: true,
        wait: 1000,
      },
      {
        edges: ['results', 'response'],
        moves: [{ segs: ['results', 'response'], reply: true }],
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
    '  <div class="qi-controls qi-controls--split qi-saf__controls">',
    // Writes on one row, reads on the next.
    '    <div class="qi-group qi-saf__types" role="group" aria-label="Request type">',
    ...['write', 'read'].map(
      (kind) =>
        '      <div class="qi-group">' +
        Object.entries(FLOWS)
          .filter(([, f]) => f.kind === kind)
          .map(
            ([k, f]) =>
              `<button type="button" class="qi-chip" data-flow="${k}" aria-pressed="false"><span class="qi-chip__swatch qi-saf__k--${f.kind}"></span>${f.label}</button>`,
          )
          .join('') +
        '</div>',
    ),
    '    </div>',
    '    <div class="qi-group" role="group" aria-label="Playback">',
    '      <button type="button" class="qi-chip" data-act="play">Pause</button>',
    '      <button type="button" class="qi-chip" data-act="step">Step ›</button>',
    '      <button type="button" class="qi-chip" data-act="replay">Replay</button>',
    '    </div>',
    '  </div>',
    '  <div class="qi-saf__stage"></div>',
    '  <p class="qi-status qi-saf__status" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('');

  const $ = (s) => node.querySelector(s);
  const stage = $('.qi-saf__stage');
  const statusEl = $('.qi-saf__status');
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

  function makeDot(parent, cls, r) {
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', cls);
    g.innerHTML = `<circle r="${r}"/>`;
    parent.appendChild(g);
    return g;
  }

  async function animateMove(move, token, instant) {
    const f = FLOWS[flowKey];
    const cls = `qi-saf__dot qi-saf__k--${f.kind}${move.reply ? ' is-reply' : ''}${move.bg ? ' is-bg' : ''}`;
    const g = makeDot(dotsEl(), cls, 9);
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
    setStepView(s);
    syncButtons();
    await Promise.all(s.moves.map((m) => animateMove(m, token, instant)));
    if (token !== run) return;
    if (s.awaitCheck) {
      if (instant || !playing) {
        // Step or reduced motion: show the outcome of the next check at once.
        const path = pathOf('check2');
        place(
          makeDot(dotsEl(), 'qi-saf__dot qi-saf__k--read', 9),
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
    statusEl.innerHTML = FLOWS[key].summary;
    playing = (autoplayIt || playing) && !reduced;
    syncButtons();
    if (playing) autoplay(run);
  }

  // Shows step i at once, holding there (Step, or a re-rendered drawing).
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
    const c = makeDot(dotsEl(), 'qi-saf__dot qi-saf__k--read', 9);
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
