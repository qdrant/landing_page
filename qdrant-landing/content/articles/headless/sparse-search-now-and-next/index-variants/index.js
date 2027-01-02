/*
 * index-variants island: the three inverted index variants of a sparse vector index.
 *
 * The mutable index accepts writes and lives only in RAM. When a segment grows
 * and stops changing, the optimizer replaces it with an immutable index, which
 * is compressed and saved to disk, and which is either loaded into RAM or read
 * from disk when needed.
 */

const NS = 'http://www.w3.org/2000/svg';
const W = 820;
const COLS = [
  { name: 'Mutable', sub: 'accepts writes', cls: 'a', values: ['RAM only', 'yes', 'yes', 'no'] },
  { name: 'Immutable in-RAM', sub: 'read-only', cls: 'b', values: ['loaded into RAM', 'no', 'no', 'yes'] },
  { name: 'Immutable on-disk', sub: 'read-only', cls: 'c', values: ['stays on disk', 'no', 'no', 'yes'] },
];
const ROWS = ['where the data lives', 'accepts writes', 'look-ahead pruning', 'saved to disk'];
const LABEL_W = 210;
const COL_W = 190;
const COL_GAP = 10;

function el(name, attrs, text) {
  const node = document.createElementNS(NS, name);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  if (text != null) node.textContent = text;
  return node;
}

export function mount(node) {
  node.classList.add('iv');
  node.innerHTML = [
    '<div class="qi-fig">',
    `  <svg class="qi-svg" viewBox="0 0 ${W} 300" role="img" aria-label="Three variants of the sparse inverted index. The mutable index lives only in RAM and accepts writes. When a segment stops changing, the optimizer replaces it with an immutable index, loaded into RAM or kept on disk, which is saved to disk and has no look-ahead pruning."></svg>`,
    '</div>',
  ].join('');
  const svg = node.querySelector('svg');
  svg.appendChild(el('rect', { class: 'qi-frame', x: 0.5, y: 0.5, width: W - 1, height: 299, rx: 8 }));

  COLS.forEach((c, k) => {
    const x = LABEL_W + k * (COL_W + COL_GAP);
    svg.appendChild(el('rect', { class: `iv__head iv__head--${c.cls}`, x, y: 16, width: COL_W, height: 54, rx: 6 }));
    svg.appendChild(el('text', { class: 'iv__name', x: x + COL_W / 2, y: 40, 'text-anchor': 'middle' }, c.name));
    svg.appendChild(el('text', { class: 'iv__sub', x: x + COL_W / 2, y: 60, 'text-anchor': 'middle' }, c.sub));
  });

  // Arrow from mutable to the two immutable variants
  svg.appendChild(el('text', { class: 'iv__arrow', x: LABEL_W + COL_W + COL_GAP + COL_W + COL_GAP / 2, y: 92, 'text-anchor': 'middle' }, 'built by the optimizer once a segment stops changing'));

  ROWS.forEach((r, i) => {
    const y = 124 + i * 42;
    svg.appendChild(el('text', { class: 'iv__row', x: 16, y: y + 22 }, r));
    COLS.forEach((c, k) => {
      const x = LABEL_W + k * (COL_W + COL_GAP);
      const v = c.values[i];
      const on = v === 'yes';
      svg.appendChild(el('rect', { class: `iv__cell${on ? ' iv__cell--on' : ''}`, x, y, width: COL_W, height: 32, rx: 5 }));
      svg.appendChild(el('text', { class: 'iv__val', x: x + COL_W / 2, y: y + 21, 'text-anchor': 'middle' }, v));
    });
  });

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
