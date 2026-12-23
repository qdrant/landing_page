/*
 * two-step-topk island: the top 2 of a row of 8 scores, found in two steps (cut the row in
 * blocks, take the top 2 of each block, then the top 2 of what is left). The result is the
 * same as the top 2 of the whole row.
 */

const NS = 'http://www.w3.org/2000/svg';
const W = 760;
const H = 338;
const ROW = [3, 9, 1, 7, 8, 2, 6, 5];
const K = 2;
const BLOCKS = 2;

const topK = (values, k) => [...values].sort((a, b) => b - a).slice(0, k);

function S(parent, tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

const CELL = 44;
const STEP = 50;
const X0 = 200;
const GAP = 20;

function cell(svg, x, y, value, hot) {
  S(svg, 'rect', { class: 'tk__cell' + (hot ? ' is-hot' : ''), x, y, width: CELL, height: 36, rx: 5 });
  S(svg, 'text', { class: 'tk__val' + (hot ? ' is-hot' : ''), x: x + CELL / 2, y: y + 24, 'text-anchor': 'middle' }, String(value));
}

function label(svg, y, title, sub) {
  S(svg, 'text', { class: 'tk__step', x: 16, y: y + 16 }, title);
  S(svg, 'text', { class: 'qi-label', x: 16, y: y + 34 }, sub);
}

function down(svg, y) {
  S(svg, 'path', { class: 'tk__arrow', d: `M405 ${y}V${y + 22}` });
  S(svg, 'path', { class: 'tk__head', d: `M399 ${y + 18}L405 ${y + 28}L411 ${y + 18}Z` });
}

export function mount(node) {
  node.classList.add('tk');
  const size = ROW.length / BLOCKS;
  const blocks = Array.from({ length: BLOCKS }, (_, b) => ROW.slice(b * size, (b + 1) * size));
  const winners = blocks.map((blk) => topK(blk, K));
  const candidates = winners.flat();
  const final = topK(candidates, K);

  node.innerHTML = `<div class="qi-fig">
  <svg class="qi-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Finding the top 2 of 8 scores in two steps: cut the row in 2 blocks, keep the top 2 of each block, then take the top 2 of the 4 candidates. The result equals the top 2 of the whole row."></svg>
  <p class="qi-status" role="status">The answer is the same as sorting the whole row, because a value in the overall top ${K} is always in the top ${K} of its own block.</p>
</div>`;
  const svg = node.querySelector('svg');
  S(svg, 'rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: W - 1, height: 336, rx: 8 });

  // 1: the whole row
  label(svg, 24, '1  One long row', `${ROW.length} scores`);
  ROW.forEach((v, i) => cell(svg, X0 + i * STEP, 24, v, false));
  down(svg, 64);

  // 2: blocks, top K of each
  label(svg, 108, '2  Cut in blocks', `top ${K} of each block`);
  blocks.forEach((blk, b) => {
    const bx = X0 + b * (size * STEP + GAP);
    S(svg, 'rect', { class: 'tk__block', x: bx - 6, y: 100, width: size * STEP + 6, height: 52, rx: 8 });
    S(svg, 'text', { class: 'qi-label', x: bx - 2, y: 96 }, `block ${b + 1}`);
    blk.forEach((v, i) => cell(svg, bx + i * STEP, 108, v, winners[b].includes(v)));
  });
  down(svg, 154);

  // 3: candidates
  const cWidth = candidates.length * STEP - (STEP - CELL);
  const cX = X0 + (size * STEP * BLOCKS + GAP - 6 - cWidth) / 2;
  label(svg, 198, '3  Candidates', `${K} per block = ${candidates.length}`);
  candidates.forEach((v, i) => cell(svg, cX + i * STEP, 198, v, final.includes(v)));
  down(svg, 244);

  // 4: final
  const fWidth = final.length * STEP - (STEP - CELL);
  const fX = X0 + (size * STEP * BLOCKS + GAP - 6 - fWidth) / 2;
  label(svg, 288, '4  Top ' + K, `of the ${candidates.length} candidates`);
  final.forEach((v, i) => cell(svg, fX + i * STEP, 288 - 0, v, true));
  S(svg, 'text', { class: 'tk__result', x: fX + fWidth + 16, y: 311 }, `= the top ${K} of the whole row`);

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
