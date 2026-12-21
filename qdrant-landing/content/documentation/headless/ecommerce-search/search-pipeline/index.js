/*
 * search-pipeline island: the search as tuned in this guide, one row per
 * stage, each tagged with the step that tunes it. Static drawing, no controls.
 * scene(palette) is shared by the live island and the image fallback.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const ROWS = [
  { step: 'Step 3', title: 'Find candidates', body: 'Dense and sparse search, with the sparse query cut to its top terms', c: 'c3' },
  { step: 'Step 4', title: 'Rerank by photo', body: 'Image similarity orders the candidates, instead of fusing three lists', c: 'c4' },
  { step: 'Step 6', title: 'Apply a minimum score', body: 'Short queries on a price sort drop products below the cutoff', c: 'c2' },
  { step: 'Step 5', title: 'Add boosts', body: 'In-stock and popularity boosts, scaled to the spread of the scores', c: 'c1' },
  { step: 'Step 6', title: 'Sort by price', body: 'Only when the shopper or the agent asks for it', c: 'c2' },
  { step: 'Steps 0 to 2', title: 'Return four products', body: 'Scored with P@4 on a golden set, with ties counted and recall checked', c: 'c3' },
];

export function scene(p, id = 'pipe') {
  const H = 52;
  const GAP = 22;
  const top = 6;
  const height = top + ROWS.length * H + (ROWS.length - 1) * GAP + 6;
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 ${height}" width="720" height="${height}" role="img" aria-labelledby="${id}-t ${id}-d">`,
    `<title id="${id}-t">The tuned search pipeline, from candidates to four products</title>`,
    `<desc id="${id}-d">${esc(ROWS.map((r, i) => `Stage ${i + 1}, ${r.title} (${r.step}): ${r.body}.`).join(' '))}</desc>`,
    `<defs><marker id="${id}-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L9 5L0 10Z" fill="${p.muted}"/></marker></defs>`,
  ];
  ROWS.forEach((r, i) => {
    const y = top + i * (H + GAP);
    out.push(
      `<text x="0" y="${y + 31}" font-size="14" fill="${p.muted}">${esc(r.step)}</text>`,
      `<rect x="104" y="${y}" width="614" height="${H}" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="1.5"/>`,
      `<rect x="105" y="${y + 1}" width="4" height="${H - 2}" rx="2" fill="${p[r.c]}"/>`,
      `<text x="122" y="${y + 22}" font-size="16" font-weight="600" fill="${p.fg}">${esc(r.title)}</text>`,
      `<text x="122" y="${y + 41}" font-size="15" fill="${p.fg}">${esc(r.body)}</text>`,
    );
    if (i < ROWS.length - 1) {
      out.push(`<path d="M411 ${y + H + 2}V${y + H + GAP - 3}" fill="none" stroke="${p.muted}" stroke-width="2" stroke-linecap="round" marker-end="url(#${id}-ah)"/>`);
    }
  });
  out.push('</svg>');
  return out.join('');
}

const LIVE = { fg: 'var(--qi-fg)', muted: 'var(--qi-muted)', surface: 'var(--qi-surface)', border: 'var(--qi-border)', c1: 'var(--qi-cat-1)', c2: 'var(--qi-cat-2)', c3: 'var(--qi-cat-3)', c4: 'var(--qi-cat-4)' };
let n = 0;

export function mount(node) {
  node.classList.add('qi-pipe');
  node.innerHTML = `<div class="qi-fig">${scene(LIVE, `pipe${n++}`)}</div>`;
  node.querySelector('svg').classList.add('qi-svg');
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
