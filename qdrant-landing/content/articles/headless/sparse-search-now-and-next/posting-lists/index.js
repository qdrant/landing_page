/*
 * posting-lists island: the same four sparse vectors, read by document and read by term.
 *
 * Left: each document with its (term, weight) pairs. Right: the posting lists built
 * from them, one per term, with the IDs of the documents that contain it and their
 * weights, sorted by ID. Picking a term highlights it in both panels. Documents,
 * terms, and weights are illustrative.
 */

const NS = 'http://www.w3.org/2000/svg';
const W = 760;
const H = 212;
const TERMS = ['we', 'love', 'Qdrant'];
const COLOR = { we: 'cat2', love: 'cat1', Qdrant: 'cat3' };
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
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls">',
    '    <div class="qi-group" role="group" aria-label="Highlight a term">',
    TERMS.map((t) => `      <button type="button" class="qi-chip" data-term="${t}" aria-pressed="false"><span class="qi-chip__swatch pl__swatch--${COLOR[t]}"></span>${t}</button>`).join('\n'),
    '    </div>',
    '  </div>',
    `  <svg class="qi-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Four documents with their terms and weights on the left, and the posting lists built from them on the right: for each term, the IDs of the documents that contain it with their weights, sorted by ID."></svg>`,
    '  <p class="qi-status qi-status--2" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('\n');
  const svg = node.querySelector('svg');
  const status = node.querySelector('.qi-status');
  const chips = [...node.querySelectorAll('[data-term]')];
  const DEFAULT = 'Each document <b>d1, d2, d4, d7</b> is a sparse vector: the numbers are its ID. Pick a term to see where it appears in the documents and in its posting list.';
  status.innerHTML = DEFAULT;

  // Left panel: by document
  svg.appendChild(el('rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: 356, height: H - 1, rx: 8 }));
  svg.appendChild(el('text', { class: 'qi-title', x: 16, y: 28 }, 'Documents'));
  svg.appendChild(el('text', { class: 'qi-label', x: 16, y: 46 }, 'dN = the document with ID N'));
  DOCS.forEach((d, r) => {
    const y = 62 + r * 36;
    svg.appendChild(el('text', { class: 'pl__id', x: 16, y: y + 19 }, `d${d.id}`));
    Object.entries(d.terms).forEach(([term, w], k) => {
      const x = 62 + k * 140;
      const g = el('g', { class: 'pl__item', 'data-term': term });
      g.appendChild(el('rect', { class: `pl__chip pl__chip--${COLOR[term]}`, x, y: y + 1, width: 130, height: 26, rx: 5 }));
      g.appendChild(el('text', { class: 'pl__chiptext', x: x + 65, y: y + 19, 'text-anchor': 'middle' }, `${term} ${w.toFixed(1)}`));
      svg.appendChild(g);
    });
  });

  // Right panel: by term
  svg.appendChild(el('rect', { class: 'qi-frame', x: 368.5, y: 0.5, width: 391, height: H - 1, rx: 8 }));
  svg.appendChild(el('text', { class: 'qi-title', x: 384, y: 28 }, 'Posting lists'));
  svg.appendChild(el('text', { class: 'qi-label', x: 384, y: 46 }, 'one per term, sorted by ID'));
  TERMS.forEach((term, r) => {
    const y = 66 + r * 46;
    const g = el('g', { class: 'pl__item', 'data-term': term });
    g.appendChild(el('text', { class: `pl__term pl__term--${COLOR[term]}`, x: 384, y: y + 24 }, term));
    DOCS.filter((d) => term in d.terms).forEach((d, k) => {
      const x = 470 + k * 94;
      g.appendChild(el('rect', { class: `pl__cell pl__cell--${COLOR[term]}`, x, y, width: 86, height: 36, rx: 6 }));
      g.appendChild(el('text', { class: 'pl__celltext', x: x + 43, y: y + 16, 'text-anchor': 'middle' }, `d${d.id}`));
      g.appendChild(el('text', { class: 'pl__cellweight', x: x + 43, y: y + 30, 'text-anchor': 'middle' }, d.terms[term].toFixed(1)));
    });
    svg.appendChild(g);
  });

  const items = [...svg.querySelectorAll('.pl__item')];
  let selected = null;
  function apply() {
    items.forEach((g) => g.classList.toggle('is-dim', selected !== null && g.dataset.term !== selected));
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.term === selected)));
    if (selected === null) {
      status.innerHTML = DEFAULT;
      return;
    }
    const ids = DOCS.filter((d) => selected in d.terms).map((d) => `d${d.id}`);
    status.innerHTML = `<b>${selected}</b> appears in ${ids.join(', ')}, so its posting list has one entry for each, sorted by ID, with the weight it has in that document.`;
  }
  chips.forEach((c) => c.addEventListener('click', () => {
    selected = selected === c.dataset.term ? null : c.dataset.term;
    apply();
  }));

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
