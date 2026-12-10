/*
 * posting-lists island: the same four sparse vectors, read by document and read by term.
 *
 * Top: each document with its (term, weight) pairs. Bottom: the inverted index
 * built from them, one posting list per term, with the documents that contain
 * it and their weights, sorted by ID. Documents, terms, and weights are illustrative.
 */

const NS = 'http://www.w3.org/2000/svg';
const W = 820;
const CELL_W = 92;
const CELL_H = 40;
const GAP = 8;
const LABEL_W = 120;

const TERMS = { we: 'cat2', love: 'cat1', Qdrant: 'cat3' };
const DOCS = [
  { id: 1, terms: { we: 0.8, love: 0.3 } },
  { id: 2, terms: { love: 1.2, Qdrant: 3.9 } },
  { id: 4, terms: { love: 0.2, Qdrant: 2.5 } },
  { id: 7, terms: { we: 0.6 } },
];

function el(name, attrs, text) {
  const node = document.createElementNS(NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (text != null) node.textContent = text;
  return node;
}

export function mount(node) {
  node.classList.add('pl');
  const height = 392;
  node.innerHTML = [
    '<div class="qi-fig">',
    `  <svg class="qi-svg" viewBox="0 0 ${W} ${height}" role="img" aria-label="Four documents, each with its terms and weights, and the posting lists built from them: for each term, the IDs of the documents that contain it with their weights, sorted by ID."></svg>`,
    '</div>',
  ].join('');
  const svg = node.querySelector('svg');

  // Panel 1: by document
  svg.appendChild(el('rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: W - 1, height: 176, rx: 8 }));
  svg.appendChild(el('text', { class: 'qi-title', x: 16, y: 28 }, 'Sparse vectors, one per document'));
  DOCS.forEach((d, r) => {
    const y = 44 + r * 30;
    svg.appendChild(el('text', { class: 'pl__id', x: 16, y: y + 19 }, `d${d.id}`));
    Object.entries(d.terms).forEach(([term, w], k) => {
      const x = LABEL_W + k * (CELL_W + GAP + 36);
      svg.appendChild(el('rect', { class: `pl__chip pl__chip--${TERMS[term]}`, x, y: y + 2, width: CELL_W + 36, height: 24, rx: 5 }));
      svg.appendChild(el('text', { class: 'pl__chiptext', x: x + (CELL_W + 36) / 2, y: y + 19, 'text-anchor': 'middle' }, `${term} ${w.toFixed(1)}`));
    });
  });

  // Panel 2: by term
  const top = 192;
  svg.appendChild(el('rect', { class: 'qi-frame', x: 0.5, y: top + 0.5, width: W - 1, height: 192, rx: 8 }));
  svg.appendChild(el('text', { class: 'qi-title', x: 16, y: top + 28 }, 'Posting lists, one per term, sorted by ID'));
  Object.keys(TERMS).forEach((term, r) => {
    const y = top + 46 + r * 46;
    svg.appendChild(el('text', { class: `pl__term pl__term--${TERMS[term]}`, x: 16, y: y + 26 }, term));
    DOCS.filter((d) => term in d.terms).forEach((d, k) => {
      const x = LABEL_W + k * (CELL_W + GAP);
      svg.appendChild(el('rect', { class: `pl__cell pl__cell--${TERMS[term]}`, x, y, width: CELL_W, height: CELL_H, rx: 6 }));
      svg.appendChild(el('text', { class: 'pl__celltext', x: x + CELL_W / 2, y: y + 19, 'text-anchor': 'middle' }, `d${d.id}`));
      svg.appendChild(el('text', { class: 'pl__cellweight', x: x + CELL_W / 2, y: y + 34, 'text-anchor': 'middle' }, d.terms[term].toFixed(1)));
    });
  });

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
