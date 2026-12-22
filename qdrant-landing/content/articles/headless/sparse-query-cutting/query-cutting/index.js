/*
 * query-cutting island: what cutting a sparse query changes for the search.
 *
 * A sparse query is a set of weighted terms, and each term owns a posting list that the search walks.
 * Cutting keeps the N terms with the highest absolute weight, so the lists of the dropped terms are never read.
 * The terms, weights, and posting list lengths are illustrative; they are not measured values.
 */

const NS = 'http://www.w3.org/2000/svg';
const TERMS = [
  { term: 'vector', weight: 5.9, len: 48 },
  { term: 'sparse', weight: 4.1, len: 16 },
  { term: 'index', weight: 2.2, len: 30 },
  { term: 'fast', weight: 0.8, len: 22 },
  { term: 'the', weight: 0.3, len: 84 },
];
const CUTS = [
  { keep: 5, label: 'No cut' },
  { keep: 3, label: 'Keep top 3' },
  { keep: 2, label: 'Keep top 2' },
  { keep: 1, label: 'Keep top 1' },
];
const TOTAL = TERMS.reduce((s, t) => s + t.len, 0);
const W = 900;
const H = 360;
const ROW = 52;
const TOP = 96;
const WBAR = 200;
const LBAR = 360;

function el(name, attrs, text) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  return n;
}

export function mount(node) {
  node.classList.add('qc-fig');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls">',
    '    <div class="qi-group" role="group" aria-label="Query cut">',
    CUTS.map((c, i) => `<button type="button" class="qi-chip" data-i="${i}" aria-pressed="${i === 0}">${c.label}</button>`).join(''),
    '    </div>',
    '  </div>',
    `  <svg class="qi-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="A sparse query with five weighted terms and the posting list each term reads"></svg>`,
    '  <p class="qi-status" aria-live="polite"></p>',
    '</div>',
  ].join('\n');

  const svg = node.querySelector('svg');
  const status = node.querySelector('.qi-status');
  const chips = [...node.querySelectorAll('[data-i]')];

  svg.append(el('rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8 }));
  svg.append(el('text', { class: 'qc-head', x: 24, y: 40 }, 'Query term and weight'));
  svg.append(el('text', { class: 'qc-head', x: 480, y: 40 }, 'Posting list read by the search'));
  svg.append(el('text', { class: 'qc-sub', x: 24, y: 64 }, 'sorted by weight'));
  svg.append(el('text', { class: 'qc-sub', x: 480, y: 64 }, 'illustrative sizes, one block per 4 entries'));

  const rows = TERMS.map((t, i) => {
    const y = TOP + i * ROW;
    const g = el('g', { class: 'qc-row' });
    g.append(el('text', { class: 'qc-term', x: 24, y: y + 24 }, t.term));
    g.append(el('rect', { class: 'qc-wbar', x: 120, y: y + 8, width: (t.weight / 5.9) * WBAR, height: 24, rx: 4 }));
    g.append(el('text', { class: 'qc-num', x: 120 + (t.weight / 5.9) * WBAR + 10, y: y + 25 }, t.weight.toFixed(1)));
    g.append(el('line', { class: 'qc-link', x1: 400, x2: 470, y1: y + 20, y2: y + 20 }));
    const blocks = Math.ceil(t.len / 4);
    for (let b = 0; b < blocks; b++) {
      g.append(el('rect', { class: 'qc-cell', x: 480 + b * 9, y: y + 8, width: 7, height: 24, rx: 1.5 }));
    }
    g.append(el('text', { class: 'qc-num', x: 480 + blocks * 9 + 8, y: y + 25 }, t.len + ' entries'));
    svg.append(g);
    return g;
  });

  const captions = CUTS.map(({ keep }) => {
    const caption = document.createElement('span');
    const walked = TERMS.slice(0, keep).reduce((s, t) => s + t.len, 0);
    caption.innerHTML = keep === TERMS.length
      ? `Without a cut, the query walks all <b>${keep}</b> posting lists: <b>${TOTAL}</b> entries.`
      : `Keeping the top <b>${keep}</b> terms by weight, the query walks <b>${keep}</b> posting lists and <b>${walked}</b> entries instead of ${TOTAL}, about <b>${(TOTAL / walked).toFixed(1)}×</b> fewer. The dropped terms carry the smallest weights, so they add the least to each score.`;
    status.append(caption);
    return caption;
  });

  function render(ci) {
    const { keep } = CUTS[ci];
    rows.forEach((g, i) => g.setAttribute('class', 'qc-row' + (i < keep ? ' is-kept' : ' is-dropped')));
    captions.forEach((caption, i) => caption.setAttribute('aria-hidden', String(i !== ci)));
    chips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === ci)));
  }

  chips.forEach((c, i) => c.addEventListener('click', () => render(i)));
  render(0);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
