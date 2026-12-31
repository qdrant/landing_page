/*
 * sparseup-pipeline island: one short document walked through SparseUp, one step at a time
 * (prefix and tokenize, embed, rotary positions, two kinds of attention, gated feed-forward, scores, pool). Tokens and scores are
 * illustrative. The sliding window is 1 token here (it is 64 in the model), and the top-k
 * keeps 2 words here (it keeps 12 in the model). Sizes in the labels are SparseUp's.
 */

const NS = 'http://www.w3.org/2000/svg';
const W = 760;
const H = 350;
const STAGES = ['1 Tokenize', '2 Embed', '3 Layers', '4 Scores', '5 Pool'];
const TOKENS = ['[D]', 'the', 'dog', 'barks', 'at', 'night'];
const SHIFT = 18;
// Scores of the token "dog" for a few words (frame 4)
const DOG_SCORES = [
  { w: 'dog', v: 24.5, kept: true },
  { w: 'puppy', v: 21.0, kept: true },
  { w: 'animal', v: 19.2, kept: false },
  { w: 'cat', v: 17.0, kept: false },
  { w: 'banana', v: 9.0, kept: false },
];
// Scores kept after the shift and the top-k, per token ([D], the, dog, barks, at, night)
const WORDS = [
  { w: 'dog', s: [2.0, 0, 6.5, 4.0, 0, 0] },
  { w: 'puppy', s: [0, 0, 3.0, 0, 0, 0] },
  { w: 'bark', s: [0, 0, 0, 5.2, 0, 0] },
  { w: 'night', s: [0, 0, 0, 0, 0, 7.0] },
];
const best = (row) => Math.max(...row.s.slice(1)); // the prefix token [D] does not count
const weight = (row) => Math.log(1 + best(row));

const CELL = { w: 100, h: 40, gap: 10, x0: 16 };
const GRID_Y = 150;
const cellX = (c) => CELL.x0 + c * (CELL.w + CELL.gap);
const cx = (c) => cellX(c) + CELL.w / 2;

function S(parent, tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

function vectorBars(g, x, y, seed) {
  for (let k = 0; k < 5; k++) {
    const h = 4 + ((seed * 11 + k * 7) % 5) * 5;
    S(g, 'rect', { class: 'nu__bar', x: x + k * 8, y: y + 24 - h, width: 5, height: h, rx: 1 });
  }
}

function tokenGrid(g, bars) {
  TOKENS.forEach((t, c) => {
    const x = cellX(c);
    S(g, 'rect', { class: 'nu__cell' + (c === 0 ? ' is-prefix' : ''), x, y: GRID_Y, width: CELL.w, height: CELL.h, rx: 6 });
    S(g, 'text', { class: 'nu__tok', x: x + 10, y: GRID_Y + 25 }, t);
    if (bars) vectorBars(g, x + CELL.w - 44, GRID_Y + 8, c);
  });
}

const note = (g, x, y, text, cls = 'nu__note') => S(g, 'text', { class: cls, x, y }, text);

function arc(g, a, b, rise, cls = 'nu__link') {
  const top = GRID_Y;
  S(g, 'path', { class: cls, d: `M${cx(a)} ${top}Q${(cx(a) + cx(b)) / 2} ${top - rise * 2} ${cx(b)} ${top}` });
}

function drawTokenize(g) {
  note(g, 16, 112, '[D] the dog barks at night', 'nu__text');
  tokenGrid(g, false);
  note(g, 16, GRID_Y + 68, '[B, T] = [1, 6]', 'nu__shape');
  note(g, 16, GRID_Y + 96, '[D] is a prefix that marks a document ([Q] marks a query)', 'nu__label');
}

function drawEmbed(g) {
  tokenGrid(g, true);
  note(g, 16, GRID_Y + 68, '[B, T, H] = [1, 6, 768]', 'nu__shape');
  note(g, 16, GRID_Y + 96, 'word vectors only: no positions table, no types table', 'nu__label');
}

function drawWindow(g) {
  tokenGrid(g, true);
  for (let i = 0; i < TOKENS.length - 1; i++) arc(g, i, i + 1, 22);
  note(g, 16, GRID_Y + 68, 'sliding window layer: 14 of the 22 layers', 'nu__shape');
  note(g, 16, GRID_Y + 96, 'each token sees only close neighbors (1 on each side here, 64 in the model)', 'nu__label');
}

function drawFull(g) {
  tokenGrid(g, true);
  for (let i = 0; i < TOKENS.length; i++) for (let j = i + 2; j < TOKENS.length; j++) arc(g, i, j, 6 + 12 * (j - i), 'nu__link is-far');
  for (let i = 0; i < TOKENS.length - 1; i++) arc(g, i, i + 1, 22);
  note(g, 16, GRID_Y + 68, 'full attention layer: 8 of the 22 layers (every third)', 'nu__shape');
  note(g, 16, GRID_Y + 96, 'each token sees all the others', 'nu__label');
}

function drawRope(g) {
  note(g, 16, 98, 'rotation of each token\'s query and key', 'nu__text');
  TOKENS.forEach((t, c) => {
    const a = (c * 40 * Math.PI) / 180;
    const x = cx(c);
    const y = GRID_Y - 24;
    S(g, 'circle', { class: 'nu__dial', cx: x, cy: y, r: 14 });
    S(g, 'path', { class: 'nu__hand', d: `M${x} ${y}L${x + 12 * Math.sin(a)} ${y - 12 * Math.cos(a)}` });
  });
  tokenGrid(g, true);
  note(g, 16, GRID_Y + 68, 'RoPE: angle = position x a fixed step', 'nu__shape');
  note(g, 16, GRID_Y + 96, 'the angle grows with the position, so attention can tell how far apart two tokens are', 'nu__label');
}

function ffnBox(g, x, y, w, text, plain = true) {
  S(g, 'rect', { class: 'nu__chip' + (plain ? ' is-plain' : ''), x, y, width: w, height: 34, rx: 6 });
  S(g, 'text', { class: 'nu__chiptext', x: x + w / 2, y: y + 22, 'text-anchor': 'middle' }, text);
}

function drawGated(g) {
  note(g, 16, 98, 'gated feed-forward, for one token', 'nu__text');
  ffnBox(g, 16, 150, 110, 'token vector');
  S(g, 'path', { class: 'nu__arrow', d: 'M126 167H156' });
  ffnBox(g, 156, 150, 120, 'expand, split');
  S(g, 'path', { class: 'nu__arrow', d: 'M276 160L306 133M276 174L306 201' });
  ffnBox(g, 306, 116, 110, 'first half');
  ffnBox(g, 306, 184, 110, 'second half');
  S(g, 'path', { class: 'nu__arrow', d: 'M416 133H446' });
  ffnBox(g, 446, 116, 70, 'gelu', false);
  S(g, 'path', { class: 'nu__arrow', d: 'M516 133H540L556 151M416 201H540L556 183' });
  S(g, 'circle', { class: 'nu__dial', cx: 568, cy: 167, r: 14 });
  S(g, 'text', { class: 'nu__chiptext', x: 568, y: 173, 'text-anchor': 'middle' }, 'x');
  S(g, 'path', { class: 'nu__arrow', d: 'M582 167H610' });
  ffnBox(g, 606, 150, 138, 'shrink, + input');
  note(g, 16, 276, 'the first half is passed through gelu and then multiplies the second half, element by element', 'nu__label');
  note(g, 16, 250, 'the result goes back to [H] = [768] and is added to the layer input', 'nu__shape');
}

function drawScores(g) {
  note(g, 16, 94, 'scores of the token "dog" (toy example: top 2 instead of top 12)', 'nu__text');
  const zero = 110;
  const unit = 14;
  const lineX = zero + SHIFT * unit;
  DOG_SCORES.forEach((row, i) => {
    const y = 134 + i * 32;
    note(g, 16, y + 16, row.w, 'nu__word' + (row.v <= SHIFT ? ' is-zero' : ''));
    S(g, 'rect', { class: 'nu__score' + (row.v <= SHIFT ? ' is-low' : ''), x: zero, y, width: row.v * unit, height: 22, rx: 3 });
    S(g, 'text', { class: 'nu__value', x: Math.max(zero + row.v * unit, lineX) + 8, y: y + 16 }, row.v.toFixed(1));
    const verdict = row.v <= SHIFT ? 'below 18' : row.kept ? 'kept' : 'not in the top 2';
    S(g, 'text', { class: 'nu__verdict' + (row.kept ? ' is-kept' : ''), x: 560, y: y + 16 }, verdict);
  });
  S(g, 'path', { class: 'nu__shiftline', d: `M${lineX} 124V${134 + 4 * 32 + 30}` });
  S(g, 'text', { class: 'nu__shifttext', x: lineX, y: 118, 'text-anchor': 'middle' }, 'shift: 18');
}

function matrix(g, withLog) {
  const colX = (c) => 130 + c * 72;
  const maxX = 590;
  const logX = 680;
  const y0 = 124;
  TOKENS.forEach((t, c) => S(g, 'text', { class: 'nu__head' + (c === 0 ? ' is-ignored' : ''), x: colX(c), y: 112, 'text-anchor': 'middle' }, t));
  S(g, 'text', { class: 'nu__head', x: maxX, y: 112, 'text-anchor': 'middle' }, 'max');
  if (withLog) S(g, 'text', { class: 'nu__head', x: logX, y: 112, 'text-anchor': 'middle' }, 'log(1+max)');
  WORDS.forEach((row, i) => {
    const y = y0 + i * 38;
    note(g, 16, y + 20, row.w, 'nu__word');
    row.s.forEach((s, c) => {
      const isMax = c > 0 && s === best(row);
      S(g, 'rect', { class: 'nu__val' + (isMax ? ' is-max' : '') + (c === 0 ? ' is-ignored' : ''), x: colX(c) - 30, y, width: 60, height: 28, rx: 4 });
      S(g, 'text', { class: 'nu__valtext' + (s === 0 || c === 0 ? ' is-zero' : ''), x: colX(c), y: y + 19, 'text-anchor': 'middle' }, s.toFixed(1));
    });
    S(g, 'text', { class: 'nu__valtext is-strong', x: maxX, y: y + 19, 'text-anchor': 'middle' }, best(row).toFixed(1));
    if (withLog) S(g, 'text', { class: 'nu__valtext is-strong', x: logX, y: y + 19, 'text-anchor': 'middle' }, weight(row).toFixed(1));
  });
}

function drawPoolMax(g) {
  matrix(g, false);
  note(g, 16, 306, 'the prefix token [D] is ignored when we take the max', 'nu__label');
}

function drawPoolLog(g) {
  matrix(g, true);
  // fold: case variants share one dimension
  note(g, 16, 304, 'fold', 'nu__label');
  const dog = weight(WORDS[0]);
  [['Dog', 1.3], ['dog', dog]].forEach(([w, v], i) => {
    const x = 70 + i * 120;
    S(g, 'rect', { class: 'nu__chip is-plain', x, y: 286, width: 108, height: 28, rx: 5 });
    S(g, 'text', { class: 'nu__chiptext', x: x + 54, y: 305, 'text-anchor': 'middle' }, `${w} ${v.toFixed(1)}`);
  });
  S(g, 'path', { class: 'nu__arrow', d: 'M300 300H330' });
  S(g, 'rect', { class: 'nu__chip', x: 340, y: 286, width: 108, height: 28, rx: 5 });
  S(g, 'text', { class: 'nu__chiptext', x: 394, y: 305, 'text-anchor': 'middle' }, `dog ${dog.toFixed(1)}`);
  note(g, 462, 305, 'the highest wins', 'nu__label');
  note(g, 16, 346, 'sparse vector', 'nu__label');
  WORDS.forEach((row, i) => {
    const x = 130 + i * 132;
    S(g, 'rect', { class: 'nu__chip', x, y: 328, width: 120, height: 28, rx: 5 });
    S(g, 'text', { class: 'nu__chiptext', x: x + 60, y: 347, 'text-anchor': 'middle' }, `${row.w} ${weight(row).toFixed(1)}`);
  });
}

const FRAMES = [
  { stage: 0, draw: drawTokenize, msg: 'The text gets a <b>prefix</b> that says whether it is a document or a query, and is cut into tokens. A batch of one text needs no padding.' },
  { stage: 1, draw: drawEmbed, msg: 'Each token becomes a vector from the <b>word table</b> only. SparseUp has no positions table: position comes later, inside the layers (next step).' },
  { stage: 2, draw: drawRope, msg: 'Position enters inside the layers, by <b>rotating</b> each token\'s query and key by an angle that grows with its position (<b>RoPE</b>). Full attention layers and sliding window layers use different rotation bases.' },
  { stage: 2, draw: drawWindow, msg: 'Then, in 14 of the 22 layers, attention is a <b>sliding window</b>: a token only looks at the tokens close to it. This keeps long texts cheap (up to 8,192 tokens).' },
  { stage: 2, draw: drawFull, msg: 'Every third layer (8 of 22) is <b>full attention</b>: each token looks at all the others.' },
  { stage: 2, draw: drawGated, msg: 'After attention, every layer runs a <b>gated feed-forward</b> block: the token vector is expanded and split in two halves, <b>gelu(first) x second</b> acts as a gate, and the result is shrunk back and added to the input.' },
  { stage: 3, draw: drawScores, msg: 'The head scores every word of the vocabulary for every token. SparseUp then <b>subtracts a shift of 18</b>, so only scores above 18 count, and keeps each token\'s <b>top 12</b> words (top 2 in this toy example).' },
  { stage: 4, draw: drawPoolMax, msg: 'Pooling, part 1: for each word we keep the <b>highest score across the tokens</b>, ignoring the prefix token and padding.' },
  { stage: 4, draw: drawPoolLog, msg: 'Pooling, part 2: <b>log(1 + max)</b> squeezes large scores, and words that differ only by case or a leading space are <b>folded</b> into one dimension, keeping the highest weight. The non-zero words are the sparse vector.' },
];

export function mount(node) {
  node.classList.add('nu');
  node.innerHTML = `<div class="qi-fig">
  <div class="qi-controls">
    <div class="qi-group">
      <button class="qi-chip" data-act="back" type="button">Back</button>
      <button class="qi-chip qi-chip--primary" data-act="step" type="button">Step</button>
      <button class="qi-chip" data-act="reset" type="button">Reset</button>
    </div>
    <span class="qi-hint"></span>
  </div>
  <svg class="qi-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A document goes through SparseUp in five steps: tokenize, embed, layers (rotary positions, sliding window and full attention, gated feed-forward), scores with a shift and a top 12, and pool with a fold."></svg>
  <p class="qi-status" role="status" aria-live="polite"></p>
</div>`;
  const svg = node.querySelector('svg');
  const status = node.querySelector('.qi-status');
  const hint = node.querySelector('.qi-hint');
  const btn = (act) => node.querySelector(`[data-act="${act}"]`);

  S(svg, 'rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8 });
  const boxes = STAGES.map((name, i) => {
    const x = 11 + i * 152;
    const g = S(svg, 'g', { class: 'nu__stage' });
    S(g, 'rect', { x, y: 10, width: 130, height: 32, rx: 6 });
    S(g, 'text', { x: x + 65, y: 31, 'text-anchor': 'middle' }, name);
    return g;
  });
  const canvas = S(svg, 'g', { transform: 'translate(0 -24)' });

  let i = 0;
  function show(n) {
    i = n;
    const f = FRAMES[i];
    canvas.replaceChildren();
    f.draw(canvas);
    boxes.forEach((b, k) => b.setAttribute('class', 'nu__stage' + (k === f.stage ? ' is-active' : k < f.stage ? ' is-done' : '')));
    status.innerHTML = f.msg;
    hint.textContent = `${i + 1} / ${FRAMES.length}`;
    btn('step').disabled = i >= FRAMES.length - 1;
    btn('back').disabled = i <= 0;
  }
  btn('step').onclick = () => { if (i < FRAMES.length - 1) show(i + 1); };
  btn('back').onclick = () => { if (i > 0) show(i - 1); };
  btn('reset').onclick = () => show(0);
  show(0);

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
