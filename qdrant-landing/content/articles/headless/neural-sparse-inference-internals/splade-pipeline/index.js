/*
 * splade-pipeline island: a tiny batch of two texts walked through a SPLADE-like model,
 * one step at a time (tokenize, embed, layers, scores, pool). Texts, tokens, and scores
 * are illustrative. The sizes in the labels are Granite's (H = 384, V = 50,265).
 */

const NS = 'http://www.w3.org/2000/svg';
const W = 760;
const H = 330;
const STAGES = ['1 Tokenize', '2 Embed', '3 Layers', '4 Scores', '5 Pool'];
const TEXTS = ['the dog barks', 'hello'];
const TOKENS = [['the', 'dog', 'barks'], ['hello', null, null]];
// Scores of the three real tokens of text 1, for a few vocabulary words.
const WORDS = [
  { w: 'dog', s: [0.4, 6.8, 1.2] },
  { w: 'puppy', s: [-0.3, 4.1, 0.9] },
  { w: 'animal', s: [0.0, 3.2, 1.5] },
  { w: 'banana', s: [-2.3, -1.8, -2.0] },
];
const relu = (x) => Math.max(x, 0);
const weight = (row) => Math.log(1 + Math.max(...row.s.map(relu)));

const CELL = { w: 112, h: 40, gap: 14, x0: 220 };
const rowY = (r) => 112 + r * 64;
const cellX = (c) => CELL.x0 + c * (CELL.w + CELL.gap);

function S(parent, tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

// A small column of bars: a picture of "a vector of H numbers".
function vectorBars(g, x, y, seed, pad) {
  for (let k = 0; k < 5; k++) {
    const h = 4 + ((seed * 11 + k * 7) % 5) * 5;
    S(g, 'rect', { class: 'ns__bar' + (pad ? ' is-pad' : ''), x: x + k * 8, y: y + 24 - h, width: 5, height: h, rx: 1 });
  }
}

function tokenCell(g, r, c, label, opts = {}) {
  const x = cellX(c);
  const y = rowY(r);
  S(g, 'rect', { class: 'ns__cell' + (opts.pad ? ' is-pad' : '') + (opts.hot ? ' is-hot' : ''), x, y, width: CELL.w, height: CELL.h, rx: 6 });
  S(g, 'text', { class: 'ns__tok' + (opts.pad ? ' is-pad' : ''), x: x + 10, y: y + 25 }, label);
  if (opts.bars) vectorBars(g, x + CELL.w - 46, y + 8, r * 3 + c, opts.pad);
}

function tokenGrid(g, opts = {}) {
  TOKENS.forEach((row, r) => row.forEach((t, c) => tokenCell(g, r, c, t === null ? 'pad' : t, { pad: t === null, bars: opts.bars })));
}

const shape = (g, shortText, longText) => {
  S(g, 'text', { class: 'ns__shape', x: 600, y: rowY(0) + 18 }, shortText);
  if (longText) S(g, 'text', { class: 'ns__label', x: 600, y: rowY(0) + 38 }, longText);
};
const note = (g, x, y, text, cls = 'ns__note') => S(g, 'text', { class: cls, x, y }, text);

function drawTokenize(g) {
  TEXTS.forEach((t, r) => {
    note(g, 16, rowY(r) + 25, t, 'ns__text');
    S(g, 'path', { class: 'ns__arrow', d: `M146 ${rowY(r) + 20}H206` });
  });
  tokenGrid(g);
  shape(g, '[B, T]', '= [2, 3]');
  note(g, 16, 278, 'attention mask', 'ns__label');
  TOKENS.forEach((row, r) => row.forEach((t, c) => {
    const x = cellX(c);
    const y = 262 + r * 28;
    S(g, 'rect', { class: 'ns__mask' + (t === null ? ' is-pad' : ''), x, y, width: CELL.w, height: 22, rx: 4 });
    S(g, 'text', { class: 'ns__masktext', x: x + CELL.w / 2, y: y + 16, 'text-anchor': 'middle' }, t === null ? '0' : '1');
  }));
}

function drawEmbed(g) {
  tokenGrid(g, { bars: true });
  shape(g, '[B, T, H]', '= [2, 3, 384]');
  note(g, CELL.x0, 262, 'word table + positions table + types table, then layer norm');
}

function drawLayers(g) {
  tokenGrid(g, { bars: true });
  // "dog" looks at "the" and "barks": arcs above the first row
  const cx = (c) => cellX(c) + CELL.w / 2;
  const top = rowY(0);
  [0, 2].forEach((c) => {
    S(g, 'path', { class: 'ns__link', d: `M${cx(1)} ${top}Q${(cx(1) + cx(c)) / 2} ${top - 34} ${cx(c)} ${top}` });
    S(g, 'circle', { class: 'ns__dot', cx: cx(c), cy: top, r: 4 });
  });
  note(g, cellX(0), rowY(1) + CELL.h + 16, 'attention: 0 weight for padding', 'ns__label');
  shape(g, '[B, T, H]', '= [2, 3, 384]');
  note(g, CELL.x0, 262, 'attention, then feed-forward: 6 layers in Granite, 12 in SPLADE v3');
}

function drawScores(g) {
  note(g, 16, 100, 'scores of the token "dog" for four words of the vocabulary', 'ns__text');
  const zero = 250;
  const unit = 26;
  S(g, 'path', { class: 'ns__axis', d: `M${zero} 116V${116 + 4 * 34}` });
  WORDS.forEach((row, i) => {
    const y = 122 + i * 34;
    const v = row.s[1];
    const x = v >= 0 ? zero : zero + v * unit;
    note(g, 16, y + 16, row.w, 'ns__word');
    S(g, 'rect', { class: 'ns__score' + (v < 0 ? ' is-neg' : ''), x, y, width: Math.abs(v) * unit, height: 22, rx: 3 });
    S(g, 'text', { class: 'ns__value', x: v >= 0 ? zero + v * unit + 8 : zero + v * unit - 8, y: y + 16, 'text-anchor': v >= 0 ? 'start' : 'end' }, v.toFixed(1));
  });
  note(g, 16, 122 + 4 * 34 + 16, '... and 50,261 more words', 'ns__label');
  ['every token gets one score', 'for every word of the', 'vocabulary: [B, T, V]', 'V = 50,265 in Granite'].forEach((line, i) => note(g, 500, 150 + i * 20, line));
}

// Pool, step a: relu, then the max over the tokens of each row
function drawPool(g, withLog) {
  const colX = [250, 340, 430];
  const maxX = 540;
  const logX = 660;
  const y0 = 124;
  note(g, 16, 112, 'text 1', 'ns__label');
  TOKENS[0].forEach((t, c) => S(g, 'text', { class: 'ns__head', x: colX[c], y: 112, 'text-anchor': 'middle' }, t));
  S(g, 'text', { class: 'ns__head', x: maxX, y: 112, 'text-anchor': 'middle' }, 'max');
  if (withLog) S(g, 'text', { class: 'ns__head', x: logX, y: 112, 'text-anchor': 'middle' }, 'log(1 + max)');
  WORDS.forEach((row, i) => {
    const y = y0 + i * 38;
    const best = Math.max(...row.s.map(relu));
    const dead = best === 0;
    note(g, 16, y + 20, row.w, 'ns__word' + (dead ? ' is-zero' : ''));
    row.s.forEach((s, c) => {
      const isMax = !dead && relu(s) === best;
      S(g, 'rect', { class: 'ns__val' + (isMax ? ' is-max' : ''), x: colX[c] - 38, y, width: 76, height: 28, rx: 4 });
      S(g, 'text', { class: 'ns__valtext' + (s <= 0 ? ' is-zero' : ''), x: colX[c], y: y + 19, 'text-anchor': 'middle' }, relu(s).toFixed(1));
    });
    S(g, 'text', { class: 'ns__valtext' + (dead ? ' is-zero' : ' is-strong'), x: maxX, y: y + 19, 'text-anchor': 'middle' }, best.toFixed(1));
    if (withLog) S(g, 'text', { class: 'ns__valtext' + (dead ? ' is-zero' : ' is-strong'), x: logX, y: y + 19, 'text-anchor': 'middle' }, dead ? '0' : weight(row).toFixed(1));
  });
  if (!withLog) return;
  note(g, 16, 306, 'sparse vector', 'ns__label');
  WORDS.filter((row) => weight(row) > 0).forEach((row, i) => {
    const x = 140 + i * 140;
    S(g, 'rect', { class: 'ns__chip', x, y: 288, width: 128, height: 28, rx: 5 });
    S(g, 'text', { class: 'ns__chiptext', x: x + 64, y: 307, 'text-anchor': 'middle' }, `${row.w} ${weight(row).toFixed(1)}`);
  });
  note(g, 140, 338, 'banana has weight 0, so it is not stored', 'ns__label');
}

const FRAMES = [
  { stage: 0, draw: drawTokenize, msg: 'The texts are cut into <b>tokens</b>. The shorter text gets <b>padding</b>, so both rows have 3 tokens, and the <b>attention mask</b> marks real tokens (1) and padding (0).' },
  { stage: 1, draw: drawEmbed, msg: 'Each token becomes a <b>vector</b> of H numbers: its word vector, plus its position, plus its type, followed by layer normalization.' },
  { stage: 2, draw: drawLayers, msg: 'In each layer, <b>attention</b> lets a token look at the others, so "dog" takes in "the" and "barks". Padding gets weight 0. A feed-forward block follows, and the shape does not change.' },
  { stage: 3, draw: drawScores, msg: 'The scoring head gives every token a <b>score for each word of the vocabulary</b>, including words that are not in the text, like "puppy". Negative scores mean "does not fit".' },
  { stage: 4, draw: (g) => drawPool(g, false), msg: 'Pooling, part 1: negative scores become 0 (<b>relu</b>), then for each word we keep the <b>highest score across the tokens</b>. Padding tokens never count.' },
  { stage: 4, draw: (g) => drawPool(g, true), msg: 'Pooling, part 2: <b>log(1 + max)</b> squeezes large scores. Only the non-zero words are stored, as pairs of a vocabulary ID and a weight: that is the sparse vector.' },
];

export function mount(node) {
  node.classList.add('ns');
  node.innerHTML = `<div class="qi-fig">
  <div class="qi-controls">
    <div class="qi-group">
      <button class="qi-chip" data-act="back" type="button">Back</button>
      <button class="qi-chip qi-chip--primary" data-act="step" type="button">Step</button>
      <button class="qi-chip" data-act="reset" type="button">Reset</button>
    </div>
    <span class="qi-hint"></span>
  </div>
  <svg class="qi-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A batch of two texts goes through a SPLADE-like model in five steps: tokenize, embed, layers, scores, pool."></svg>
  <p class="qi-status" role="status" aria-live="polite"></p>
</div>`;
  const svg = node.querySelector('svg');
  const status = node.querySelector('.qi-status');
  const hint = node.querySelector('.qi-hint');
  const btn = (act) => node.querySelector(`[data-act="${act}"]`);

  S(svg, 'rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8 });
  const boxes = STAGES.map((name, i) => {
    const x = 11 + i * 152;
    const g = S(svg, 'g', { class: 'ns__stage' });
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
    boxes.forEach((b, k) => b.setAttribute('class', 'ns__stage' + (k === f.stage ? ' is-active' : k < f.stage ? ' is-done' : '')));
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
