/*
 * padding-batching island: the same four texts in one random-order batch, and sorted by
 * length into two batches. Every text is padded to the longest in its batch, so the bars
 * show real tokens (solid) and padding (dashed). Token counts are illustrative, and the
 * batches hold 2 texts here (up to 16 texts and 4,096 padded tokens in the library).
 */

const NS = 'http://www.w3.org/2000/svg';
const W = 760;
const H = 318;
const LENGTHS = [480, 90, 210, 40]; // tokens per text, in arrival order
const PER_BATCH = 2;
const UNIT = 0.55; // pixels per token
const BAR_X = 64;
const fmt = (n) => n.toLocaleString('en-US');

function S(parent, tag, attrs, text) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}

const padded = (batch) => Math.max(...batch);
const processed = (batches) => batches.reduce((sum, b) => sum + b.length * padded(b), 0);

function chunks(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

function bar(svg, x, y, length, pad) {
  S(svg, 'rect', { class: 'pb__pad', x, y, width: pad * UNIT, height: 22, rx: 4 });
  S(svg, 'rect', { class: 'pb__real', x, y, width: length * UNIT, height: 22, rx: 4 });
}

function panel(svg, x, title, batches, firstRow) {
  S(svg, 'rect', { class: 'qi-frame', x: x + 0.5, y: 0.5, width: 371, height: 276, rx: 8 });
  S(svg, 'text', { class: 'qi-title', x: x + 16, y: 28 }, title);
  S(svg, 'text', { class: 'qi-label', x: x + 16, y: 46 }, 'tokens in each text');
  let y = firstRow;
  batches.forEach((batch) => {
    if (batches.length > 1) {
      S(svg, 'text', { class: 'qi-label qi-label--strong', x: x + 16, y: y - 6 }, `padded to ${padded(batch)} tokens`);
    }
    batch.forEach((len) => {
      S(svg, 'text', { class: 'pb__len', x: x + 16, y: y + 16 }, String(len));
      bar(svg, x + BAR_X, y, len, padded(batch));
      y += 30;
    });
    y += 22;
  });
  const real = LENGTHS.reduce((a, b) => a + b, 0);
  const total = processed(batches);
  S(svg, 'text', { class: 'pb__total', x: x + 16, y: 240 }, `${fmt(total)} tokens processed`);
  S(svg, 'text', { class: 'qi-label', x: x + 16, y: 260 }, `${fmt(real)} are real text (${Math.round((real / total) * 100)}%)`);
}

export function mount(node) {
  node.classList.add('pb');
  const random = [LENGTHS];
  const sorted = chunks([...LENGTHS].sort((a, b) => a - b), PER_BATCH);
  const saved = Math.round((1 - processed(sorted) / processed(random)) * 100);
  node.innerHTML = `<div class="qi-fig">
  <svg class="qi-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="The same four texts, padded in one random-order batch and in two batches sorted by length. Sorting means far fewer padding tokens."></svg>
  <p class="qi-status" role="status"></p>
</div>`;
  const svg = node.querySelector('svg');
  panel(svg, 0, 'Random order: one batch', random, 70);
  panel(svg, 388, 'Sorted by length: two batches', sorted, 82);
  S(svg, 'rect', { class: 'pb__real', x: 16, y: 296, width: 28, height: 12, rx: 3 });
  S(svg, 'text', { class: 'qi-label', x: 52, y: 306 }, 'real text');
  S(svg, 'rect', { class: 'pb__pad', x: 150, y: 296, width: 28, height: 12, rx: 3 });
  S(svg, 'text', { class: 'qi-label', x: 186, y: 306 }, 'padding: work the model does for nothing');
  node.querySelector('.qi-status').textContent = `Same four texts, same model: sorting first means about ${saved}% fewer tokens to process. The library batches up to 16 texts or 4,096 padded tokens, whichever comes first.`;

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
