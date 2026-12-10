/*
 * max-next-weight island: how the look-ahead value lets a search skip part of the longest list.
 *
 * Same toy query as the batch scoring island: love (query weight 1.0) and
 * Qdrant (query weight 2.0), top-2. After the first batch (IDs 1 to 5) the
 * pool is full with d2 (9.0) and d4 (5.2), so the threshold is 5.2. The longest
 * remaining list is love, and the other list (Qdrant) is next at d13, so the
 * stretch d9 to d12 is covered by love alone. Weights are illustrative.
 */

const NS = 'http://www.w3.org/2000/svg';
const NID = 16;
const CW = 36;
const GX = 42;
const X0 = 210;
const CH = 42;

const LOVE = { name: 'love', qw: 1.0, items: [[1, 0.3], [2, 1.2], [4, 0.2], [9, 0.4], [10, 0.1], [15, 0.3]] };
const QDRANT = { name: 'Qdrant', qw: 2.0, items: [[2, 3.9], [4, 2.5], [13, 3.0], [15, 1.0]] };
// max_next_weight of each love element: the largest weight among the elements after it.
const MNW = LOVE.items.map((_, i) => LOVE.items.slice(i + 1).reduce((m, e) => Math.max(m, e[1]), 0));

const colX = (id) => X0 + (id - 1) * GX;
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

function el(name, attrs, text) {
  const node = document.createElementNS(NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (text != null) node.textContent = text;
  return node;
}

// Frame fields: scored = elements already scored (by list), mnw = show look-ahead values, pool = show pool,
// next = mark next_min_id at d13, stretch = shade d9..d12, bound = show bound text, skip = love elements skipped.
const FRAMES = [
  { mnw: true,
    msg: 'In the mutable index every element carries one extra value, <code>max_next_weight</code>, which is the largest weight among the elements after it in the same list. For <code>d9</code> in <code>love</code> it is <code>0.3</code>, coming from <code>d15</code>, so it tells us the best the rest of the list can offer without reading it.' },
  { mnw: true, scored: true, pool: true,
    msg: 'The first batch (<code>d1</code> to <code>d5</code>) is scored and the top-2 pool is full: <code>d2</code> has 9.0 and <code>d4</code> has 5.2, so the threshold is <code>5.2</code>. Now we ask whether the rest of the longest list can still change the top-2.' },
  { mnw: true, scored: true, pool: true, longest: true,
    msg: '<code>love</code> is the longest list that remains (3 elements against 2 for <code>Qdrant</code>), so it is the one with the most to gain, and we move it to the front.' },
  { mnw: true, scored: true, pool: true, longest: true, next: true, stretch: true,
    msg: '<code>next_min_id</code> is the smallest ID under the cursor of any other list, which is <code>d13</code> in <code>Qdrant</code>. The IDs from <code>d9</code> to <code>d12</code> are therefore covered by <code>love</code> alone, so their whole score would come from it.' },
  { mnw: true, scored: true, pool: true, longest: true, next: true, stretch: true, bound: true,
    msg: 'The best score a point in that stretch can reach is <code>max(weight, max_next_weight) × query weight</code>, which is <code>max(0.4, 0.3) × 1.0 = 0.4</code>. That is not higher than the threshold of <code>5.2</code>, so no point in the stretch can make it into the top-2.' },
  { mnw: true, scored: true, pool: true, longest: true, next: true, stretch: true, bound: true, skip: true,
    msg: 'We move the cursor of <code>love</code> ahead to <code>d13</code>, skipping <code>d9</code> and <code>d10</code> without reading them, and start the next batch there. Had the threshold been 0.2, the bound of 0.4 would have beaten it, and we would have scored the stretch as usual.' },
];

export function mount(node) {
  node.classList.add('mw');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls">',
    '    <div class="qi-group">',
    '      <button class="qi-chip" type="button" data-act="step">Step</button>',
    '      <button class="qi-chip" type="button" data-act="play" aria-pressed="false"><span>Play</span></button>',
    '      <button class="qi-chip" type="button" data-act="reset">Reset</button>',
    '    </div>',
    '    <span class="qi-hint"></span>',
    '  </div>',
    '  <svg class="qi-svg" viewBox="0 0 900 386" role="img" aria-label="Pruning with max_next_weight: after the first batch the top-2 pool is full, the longest remaining list is love, the stretch of IDs only it covers has a best possible score of 0.4, which is below the threshold of 5.2, so its cursor skips ahead."></svg>',
    '  <div class="mw-step"><span class="mw-step__num"></span><p class="mw-step__text" role="status" aria-live="polite"></p></div>',
    '</div>',
  ].join('');

  const svg = node.querySelector('svg');
  const text = node.querySelector('.mw-step__text');
  const num = node.querySelector('.mw-step__num');
  const hint = node.querySelector('.qi-hint');
  const stepBtn = node.querySelector('[data-act="step"]');
  const playBtn = node.querySelector('[data-act="play"]');
  const resetBtn = node.querySelector('[data-act="reset"]');

  svg.appendChild(el('rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: 899, height: 378, rx: 8 }));
  svg.appendChild(el('text', { class: 'mw__t mw__t--m', x: 16, y: 52 }, 'record id'));
  for (let id = 1; id <= NID; id++) {
    svg.appendChild(el('text', { class: 'mw__t mw__t--m mw__t--c', x: colX(id) + CW / 2, y: 52 }, `d${id}`));
  }

  // Stretch shading, band and next_min_id marker
  const stretch = el('rect', { class: 'mw__stretch', x: colX(9) - 3, y: 62, width: 3 * GX + CW + 6, height: 158, rx: 6 });
  svg.appendChild(stretch);
  const mark = el('text', { class: 'mw__mark', x: colX(13) - 8, y: 26 }, '▼ next_min_id');
  svg.appendChild(mark);

  // Lists
  const rows = [
    { list: LOVE, y: 72, cls: 'love' },
    { list: QDRANT, y: 166, cls: 'qdrant' },
  ];
  const cells = rows.map(({ list, y, cls }) => {
    svg.appendChild(el('text', { class: `mw__t mw__t--b mw__t--${cls}`, x: 16, y: y + 20, style: 'font-size:20px' }, list.name));
    svg.appendChild(el('text', { class: 'mw__t mw__t--m', x: 16, y: y + 40, style: 'font-size:15px' }, `query weight ${list.qw.toFixed(1)}`));
    return list.items.map(([id, w]) => {
      const g = el('g', { class: `mw__cell mw__cell--${cls}` });
      g.appendChild(el('rect', { class: 'mw__base', x: colX(id), y, width: CW, height: CH, rx: 5 }));
      g.appendChild(el('rect', { class: 'mw__tint', x: colX(id), y, width: CW, height: CH, rx: 5 }));
      g.appendChild(el('text', { class: 'mw__t mw__t--c', x: colX(id) + CW / 2, y: y + 27, style: 'font-size:16px' }, w.toFixed(1)));
      g.appendChild(el('line', { class: 'mw__strike', x1: colX(id) + 4, y1: y + CH - 4, x2: colX(id) + CW - 4, y2: y + 4 }));
      svg.appendChild(g);
      return g;
    });
  });

  // max_next_weight row under love
  const mnwRow = el('g', { class: 'mw__mnw' });
  mnwRow.appendChild(el('text', { class: 'mw__t mw__t--m', x: 16, y: 72 + CH + 28, style: 'font-size:15px' }, 'max_next_weight'));
  LOVE.items.forEach(([id], i) => {
    mnwRow.appendChild(el('text', { class: 'mw__t mw__t--c mw__t--mnw', x: colX(id) + CW / 2, y: 72 + CH + 28, style: 'font-size:15px' }, f1(MNW[i])));
  });
  svg.appendChild(mnwRow);

  // Bound text over the stretch
  const bound = el('g', { class: 'mw__bound' });
  bound.appendChild(el('text', { class: 'mw__t mw__t--accent', x: 16, y: 252, style: 'font-size:16px' }, 'best score in the stretch: max(0.4, 0.3) × 1.0 = 0.4'));
  svg.appendChild(bound);

  // Pool
  svg.appendChild(el('rect', { class: 'qi-frame', x: 0.5, y: 276.5, width: 899, height: 100, rx: 8 }));
  svg.appendChild(el('text', { class: 'mw__t mw__t--b', x: 16, y: 304, style: 'font-size:18px' }, 'Top-2 pool'));
  const pool = el('g', { class: 'mw__pool' });
  [['d2', '9.0'], ['d4', '5.2']].forEach(([d, v], i) => {
    pool.appendChild(el('rect', { class: 'mw__slot', x: 16 + i * 150, y: 316, width: 138, height: 38, rx: 5 }));
    pool.appendChild(el('text', { class: 'mw__t mw__t--c', x: 16 + i * 150 + 69, y: 341, style: 'font-size:16px' }, `${d}  ${v}`));
  });
  pool.appendChild(el('text', { class: 'mw__t mw__t--m', x: 350, y: 304, style: 'font-size:15px' }, 'threshold (worst score in pool)'));
  pool.appendChild(el('text', { class: 'mw__t mw__t--b', x: 350, y: 346, style: 'font-size:24px' }, '5.2'));
  svg.appendChild(pool);

  let i = 0;
  let timer = null;

  function show(n) {
    i = n;
    const f = FRAMES[i];
    mnwRow.style.opacity = f.mnw ? 1 : 0;
    pool.style.opacity = f.pool ? 1 : 0;
    mark.style.opacity = f.next ? 1 : 0;
    stretch.style.opacity = f.stretch ? 1 : 0;
    bound.style.opacity = f.bound ? 1 : 0;
    cells.forEach((row, r) => row.forEach((g, k) => {
      const id = rows[r].list.items[k][0];
      const done = f.scored && id <= 5;
      const skipped = f.skip && r === 0 && (id === 9 || id === 10);
      const hot = f.longest && r === 0 && id >= 9;
      g.setAttribute('class', `mw__cell mw__cell--${rows[r].cls}${done ? ' is-done' : ''}${hot && !skipped ? ' is-hot' : ''}${skipped ? ' is-skip' : ''}`);
    }));
    text.innerHTML = f.msg;
    num.textContent = i + 1;
    hint.textContent = `${i + 1} / ${FRAMES.length}`;
    stepBtn.disabled = i >= FRAMES.length - 1;
    if (i >= FRAMES.length - 1) stop();
  }

  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
    playBtn.setAttribute('aria-pressed', 'false');
    playBtn.querySelector('span').textContent = i >= FRAMES.length - 1 ? 'Replay' : 'Play';
  }

  function start() {
    if (i >= FRAMES.length - 1) show(0);
    playBtn.setAttribute('aria-pressed', 'true');
    playBtn.querySelector('span').textContent = 'Pause';
    timer = setInterval(() => { if (i < FRAMES.length - 1) show(i + 1); }, 5000);
  }

  stepBtn.addEventListener('click', () => { stop(); if (i < FRAMES.length - 1) show(i + 1); });
  playBtn.addEventListener('click', () => { if (timer) stop(); else start(); });
  resetBtn.addEventListener('click', () => { stop(); show(0); });

  show(0);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
