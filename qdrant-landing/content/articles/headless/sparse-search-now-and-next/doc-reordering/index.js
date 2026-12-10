/*
 * doc-reordering island: one round of reordering on a toy collection, step by step.
 *
 * 16 documents sit in 4 blocks of 4 (the real index uses 8,192). Each contains
 * either "love" (l) or "Qdrant" (q). The round follows the paper's idea in its
 * simplest form: count where each term occurs in the two halves of the node,
 * let each term prefer the half where it is more common, rank every document by
 * the preference of its term, and sort and cut the node in the middle. Which
 * documents contain which term is illustrative.
 */

const NS = 'http://www.w3.org/2000/svg';
const CELL = 40;
const GAP = 4;
const PAD = 8;
const BW = 4 * CELL + 3 * GAP + 2 * PAD;
const BG = 12;
const X0 = 16;
const ROW_Y = 92;
const DOCS = 'lqllqlqlqlqqlqlq';

function el(name, attrs, text) {
  const node = document.createElementNS(NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (text != null) node.textContent = text;
  return node;
}

const slotX = (s) => X0 + Math.floor(s / 4) * (BW + BG) + PAD + (s % 4) * (CELL + GAP);
const blocksOf = (kind, pos) => {
  const used = new Set();
  [...DOCS].forEach((k, d) => { if (k === kind) used.add(Math.floor(pos[d] / 4)); });
  return used.size;
};

// Where each document sits once the node is sorted: all "love" documents first, in their old order.
const sorted = (() => {
  const pos = [];
  let l = 0;
  let q = 8;
  [...DOCS].forEach((k) => pos.push(k === 'l' ? l++ : q++));
  return pos;
})();
const input = [...DOCS].map((_, i) => i);

const FRAMES = [
  { pos: input, counts: false, labels: false, cut: false,
    msg: 'Documents are numbered in the order they arrived, so the ones that contain <code>love</code> and the ones that contain <code>Qdrant</code> are mixed, and each term has to visit all 4 blocks.' },
  { pos: input, counts: true, labels: false, cut: false,
    msg: 'Reordering splits the node in two halves and counts where each term occurs. <code>love</code> is in 5 documents of the first half and 3 of the second, so it prefers the first, and <code>Qdrant</code> is the other way around, so it prefers the second.' },
  { pos: input, counts: true, labels: true, cut: false,
    msg: 'Every document is ranked by the preference of its terms: a document with <code>love</code> wants the first half, and a document with <code>Qdrant</code> wants the second. (A document with terms that disagree would end up near the cut.)' },
  { pos: sorted, counts: false, labels: true, cut: true,
    msg: 'We sort the node by this rank and cut it in the middle. Documents that share a term are now neighbors and have new IDs, so each term has to visit only 2 blocks.' },
  { pos: sorted, counts: false, labels: false, cut: true,
    msg: 'The real index repeats the same round inside each half, and keeps going until nodes are small (256 documents), with cuts placed at block boundaries.' },
];

export function mount(node) {
  node.classList.add('dr');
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
    '  <svg class="qi-svg" viewBox="0 0 820 262" role="img" aria-label="One round of doc-ID reordering on 16 documents: count where each term occurs in the two halves, rank documents by their term\'s preferred half, then sort and cut in the middle so that documents sharing a term become neighbors."></svg>',
    '  <p class="qi-status qi-status--3" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('');

  const svg = node.querySelector('svg');
  const status = node.querySelector('.qi-status');
  const hint = node.querySelector('.qi-hint');
  const stepBtn = node.querySelector('[data-act="step"]');
  const playBtn = node.querySelector('[data-act="play"]');
  const resetBtn = node.querySelector('[data-act="reset"]');

  svg.appendChild(el('rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: 819, height: 261, rx: 8 }));

  // Blocks
  for (let b = 0; b < 4; b++) {
    const bx = X0 + b * (BW + BG);
    svg.appendChild(el('text', { class: 'qi-label', x: bx, y: ROW_Y - 8 }, `block ${b}`));
    svg.appendChild(el('rect', { class: 'dr__block', x: bx, y: ROW_Y, width: BW, height: CELL + 2 * PAD, rx: 6 }));
  }

  // Counts over the two halves
  const counts = el('g', { class: 'dr__counts' });
  [[0, 'love 5, Qdrant 3'], [1, 'love 3, Qdrant 5']].forEach(([h, text]) => {
    const x1 = X0 + h * 2 * (BW + BG);
    const x2 = x1 + 2 * BW + BG;
    counts.appendChild(el('path', { class: 'dr__bracket', d: `M${x1},${ROW_Y - 26} v-6 H${x2} v6` }));
    counts.appendChild(el('text', { class: 'dr__count', x: (x1 + x2) / 2, y: ROW_Y - 42, 'text-anchor': 'middle' }, `${h === 0 ? 'first half' : 'second half'}: ${text}`));
  });
  svg.appendChild(counts);

  // Cut
  const cutX = X0 + 2 * BW + 1.5 * BG;
  const cut = el('line', { class: 'dr__cut', x1: cutX, y1: ROW_Y - 14, x2: cutX, y2: ROW_Y + CELL + 2 * PAD + 14 });
  svg.appendChild(cut);

  // Documents
  const docs = [...DOCS].map((k, d) => {
    const g = el('g', { class: 'dr__doc' });
    g.appendChild(el('rect', { class: `dr__cell dr__cell--${k === 'l' ? 'love' : 'qdrant'}`, x: 0, y: 0, width: CELL, height: CELL, rx: 5 }));
    const id = el('text', { class: 'dr__id', x: CELL / 2, y: CELL / 2 + 4, 'text-anchor': 'middle' }, String(d));
    g.appendChild(id);
    const label = el('text', { class: `dr__want dr__want--${k === 'l' ? 'love' : 'qdrant'}`, x: CELL / 2, y: CELL + 24, 'text-anchor': 'middle' }, k === 'l' ? 'first' : 'second');
    g.appendChild(label);
    svg.appendChild(g);
    return { g, id, label };
  });

  // Readout
  const readouts = [['love', 'love'], ['Qdrant', 'qdrant']].map(([name, kind], i) => {
    const y = 214 + i * 22;
    svg.appendChild(el('rect', { class: `dr__cell dr__cell--${kind}`, x: X0, y: y - 11, width: 14, height: 14, rx: 3 }));
    const t = el('text', { class: 'dr__readout', x: X0 + 22, y });
    svg.appendChild(t);
    return { t, name, kind: kind === 'love' ? 'l' : 'q' };
  });

  let i = 0;
  let timer = null;

  function show(n) {
    i = n;
    const f = FRAMES[i];
    docs.forEach((d, k) => {
      const s = f.pos[k];
      d.g.style.transform = `translate(${slotX(s)}px, ${ROW_Y + PAD}px)`;
      d.id.textContent = String(s);
      d.label.style.opacity = f.labels ? 1 : 0;
    });
    counts.style.opacity = f.counts ? 1 : 0;
    cut.style.opacity = f.cut ? 1 : 0;
    readouts.forEach((r) => { r.t.textContent = `${r.name}: ${blocksOf(r.kind, f.pos)} of 4 blocks to visit`; });
    status.innerHTML = f.msg;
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
