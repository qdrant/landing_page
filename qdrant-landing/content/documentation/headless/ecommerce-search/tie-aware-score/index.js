/*
 * tie-aware-score island: four result places, the last one held by three tied
 * products of which one is relevant, and the three ways to score the page.
 * Static drawing, no controls. Numbers: places 1 to 3 hold 2 relevant products;
 * a fixed order shows the relevant tied product (3/4 = 0.75) or not (2/4 =
 * 0.50); the tie-aware score shares place 4 among the three, (2 + 1/3) / 4.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function scene(p, id = 'ties') {
  const t = (x, y, s, o = {}) =>
    `<text x="${x}" y="${y}" font-size="${o.size || 15}"${o.bold ? ' font-weight="600"' : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''} fill="${o.fill || p.fg}">${esc(s)}</text>`;
  const chip = (x, y, w, rel, label) =>
    `<rect x="${x}" y="${y}" width="${w}" height="40" rx="4" fill="${p.bg}" stroke="${rel ? p.c3 : p.line}" stroke-width="${rel ? 2 : 1.5}"${rel ? '' : ' stroke-dasharray="4 3"'}/>` +
    t(x + w / 2, y + 17, label, { anchor: 'middle', size: 14 }) +
    t(x + w / 2, y + 33, rel ? 'relevant' : 'irrelevant', { anchor: 'middle', size: 14, bold: rel, fill: rel ? p.c3text : p.muted });
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 250" width="720" height="250" role="img" aria-labelledby="${id}-t ${id}-d">`,
    `<title id="${id}-t">Three tied products share the fourth place of a result page</title>`,
    `<desc id="${id}-d">A result page has four places. Places 1 and 2 hold relevant products and place 3 holds a product that is not relevant. Place 4 is shared by three tied products, and only one of them is relevant. A fixed order scores 0.75 if the relevant tied product comes first and 0.50 if it does not, while the tie-aware score shares place 4 among the three and gives (2 + 1/3) / 4, which is 0.58, on every run.</desc>`,
  ];
  const cols = [['Place 1', true, 'Product A'], ['Place 2', true, 'Product B'], ['Place 3', false, 'Product C']];
  cols.forEach(([place, rel, name], i) => {
    const x = i * 102;
    out.push(t(x + 45, 22, place, { anchor: 'middle', bold: true }), chip(x, 34, 90, rel, name));
  });
  out.push(
    t(366, 22, 'Place 4, tied', { anchor: 'middle', bold: true }),
    `<rect x="308" y="30" width="116" height="170" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="1.5"/>`,
    chip(316, 38, 100, true, 'Product D'), chip(316, 86, 100, false, 'Product E'), chip(316, 134, 100, false, 'Product F'),
    t(366, 222, 'same score, same price', { anchor: 'middle', size: 14, fill: p.muted }),
    t(470, 56, 'Fixed order', { bold: true }),
    t(470, 78, 'D first: 3 / 4 = 0.75'), t(470, 98, 'E or F first: 2 / 4 = 0.50'),
    t(470, 132, 'Tie-aware score', { bold: true }),
    t(470, 154, 'D, E, and F share place 4:'), t(470, 176, '(2 + 1/3) / 4 = 0.58', { bold: true }),
    t(470, 198, 'on every run', { size: 14, fill: p.muted }),
    '</svg>',
  );
  return out.join('');
}

const LIVE = { fg: 'var(--qi-fg)', muted: 'var(--qi-muted)', surface: 'var(--qi-surface)', border: 'var(--qi-border)', line: 'var(--qi-line)', bg: 'transparent', c3: 'var(--qi-cat-3)', c3text: 'var(--qi-cat-3)' };
let n = 0;

export function mount(node) {
  node.classList.add('qi-ties');
  node.innerHTML = `<div class="qi-fig">${scene(LIVE, `ties${n++}`)}</div>`;
  node.querySelector('svg').classList.add('qi-svg');
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
