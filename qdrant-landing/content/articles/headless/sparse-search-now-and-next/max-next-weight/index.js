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
    msg: 'Each element carries <b>max_next_weight</b>, the largest weight among the elements after it in its list. For <b>d9</b> in love it is 0.3, which comes from <b>d15</b>.' },
  { mnw: true, scored: true, pool: true,
    msg: 'The first batch (<b>d1</b> to <b>d5</b>) is scored and the top-2 pool is full, so the threshold is <b>5.2</b>. Can the rest of the longest list still change the top-2?' },
  { mnw: true, scored: true, pool: true, longest: true,
    msg: '<b>love</b> is the longest remaining list (3 elements against 2), so it has the most to gain and goes first.' },
  { mnw: true, scored: true, pool: true, longest: true, next: true, stretch: true,
    msg: '<b>next_min_id</b> is the smallest ID under any other cursor: <b>d13</b>. The IDs from d9 to d12 are covered by <b>love</b> alone.' },
  { mnw: true, scored: true, pool: true, longest: true, next: true, stretch: true, bound: true,
    msg: 'The best score possible there is <b>max(0.4, 0.3) × 1.0 = 0.4</b>, not higher than the threshold of <b>5.2</b>, so no point in the stretch can reach the top-2.' },
  { mnw: true, scored: true, pool: true, longest: true, next: true, stretch: true, bound: true, skip: true,
    msg: 'The cursor of <b>love</b> moves ahead to <b>d13</b>, skipping d9 and d10 unread. With a threshold of 0.2, the bound of 0.4 would win and the stretch would be scored.' },
];

export function mount(node) {
  node.classList.add('mw');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls">',
    '    <div class="qi-group">',
    '      <button class="qi-chip" type="button" data-act="back">Back</button>',
    '      <button class="qi-chip qi-chip--primary" type="button" data-act="step">Step</button>',
    '      <button class="qi-chip" type="button" data-act="reset">Reset</button>',
    '    </div>',
    '    <span class="qi-hint"></span>',
    '  </div>',
    '  <svg class="qi-svg" viewBox="0 0 900 386" role="img" aria-label="Pruning with max_next_weight: after the first batch the top-2 pool is full, the longest remaining list is love, the stretch of IDs only it covers has a best possible score of 0.4, which is below the threshold of 5.2, so its cursor skips ahead."></svg>',
    '  <p class="qi-status" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('');

  const svg = node.querySelector('svg');
  const text = node.querySelector('.qi-status');
  const hint = node.querySelector('.qi-hint');
  const stepBtn = node.querySelector('[data-act="step"]');
  const backBtn = node.querySelector('[data-act="back"]');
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
    hint.textContent = `${i + 1} / ${FRAMES.length}`;
    stepBtn.disabled = i >= FRAMES.length - 1;
    backBtn.disabled = i <= 0;
  }


  stepBtn.addEventListener('click', () => { if (i < FRAMES.length - 1) show(i + 1); });
  backBtn.addEventListener('click', () => { if (i > 0) show(i - 1); });
  resetBtn.addEventListener('click', () => show(0));

  show(0);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
