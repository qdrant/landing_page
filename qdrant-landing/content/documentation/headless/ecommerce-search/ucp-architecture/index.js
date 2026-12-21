/*
 * ucp-architecture island: how a shopping agent reaches the Qdrant search
 * through a UCP server. Static drawing, no controls. The module exports
 * scene(palette) so the same drawing is rendered with theme tokens on the page
 * and with fixed light colors for the image fallback.
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function scene(p, id = 'ucp') {
  const t = (x, y, s, o = {}) =>
    `<text x="${x}" y="${y}" font-size="${o.size || 15}"${o.bold ? ' font-weight="600"' : ''}${o.mono ? ` font-family="${p.mono}"` : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''} fill="${o.fill || p.fg}">${esc(s)}</text>`;
  const box = (x, y, w, h, color) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${p.surface}" stroke="${p.border}" stroke-width="1.5"/>` +
    `<rect x="${x + 1}" y="${y + 1}" width="4" height="${h - 2}" rx="2" fill="${color}"/>`;
  const arrow = (x1, x2, y, back) =>
    `<path d="M${x1} ${y}H${x2}" fill="none" stroke="${p.muted}" stroke-width="2" stroke-linecap="round"${back ? ' stroke-dasharray="4 4"' : ''} marker-end="url(#${id}-ah)"/>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 330" width="760" height="330" role="img" aria-labelledby="${id}-t ${id}-d">`,
    `<title id="${id}-t">A shopping agent searches your catalog through a UCP server backed by Qdrant</title>`,
    `<desc id="${id}-d">A shopping agent sends its UCP profile and a search_catalog request with a query and filters to the UCP server. The UCP server runs the search and ranking logic against Qdrant, which holds three product representations: dense MiniLM vectors on the title and category, sparse granite vectors on the title, and Gemini vectors on the product photo. Products flow back to the agent. The search and ranking logic belongs to the shop.</desc>`,
    `<defs><marker id="${id}-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L9 5L0 10Z" fill="${p.muted}"/></marker></defs>`,
    `<rect x="306" y="40" width="452" height="270" rx="6" fill="none" stroke="${p.muted}" stroke-width="1.5" stroke-dasharray="5 4"/>`,
    t(322, 66, 'Your shop: search and ranking logic', { bold: true }),
    // agent
    box(2, 136, 180, 110, p.c1),
    t(17, 166, 'Shopping agent', { bold: true, size: 16 }),
    t(17, 192, 'any MCP agent'),
    t(17, 214, 'sends its profile'),
    t(17, 234, 'and capabilities'),
    // arrows agent <-> server
    arrow(184, 320, 176), t(252, 164, 'query + filters', { anchor: 'middle' }),
    arrow(320, 184, 222, true), t(252, 246, 'products', { anchor: 'middle' }),
    // server
    box(322, 116, 180, 150, p.c2),
    t(337, 146, 'UCP server', { bold: true, size: 16 }),
    t(337, 172, '/.well-known/ucp', { mono: true, size: 14 }),
    t(337, 196, 'search_catalog', { mono: true, size: 14 }),
    t(337, 224, 'REST, MCP, or A2A'),
    t(337, 246, 'channels'),
    // arrows server <-> qdrant
    arrow(504, 580, 176), t(542, 164, 'search', { anchor: 'middle' }),
    arrow(580, 504, 222, true), t(542, 246, 'ranked', { anchor: 'middle' }),
    // qdrant
    box(582, 92, 176, 204, p.c4),
    t(597, 120, 'Qdrant', { bold: true, size: 16 }),
    t(597, 148, 'Dense, MiniLM', { bold: true }), t(597, 168, 'title + category'),
    t(597, 196, 'Sparse, granite', { bold: true }), t(597, 216, 'title'),
    t(597, 244, 'Image, Gemini', { bold: true }), t(597, 264, 'product photo'),
    '</svg>',
  ].join('');
}

const LIVE = { fg: 'var(--qi-fg)', muted: 'var(--qi-muted)', surface: 'var(--qi-surface)', border: 'var(--qi-border)', c1: 'var(--qi-cat-1)', c2: 'var(--qi-cat-2)', c3: 'var(--qi-cat-3)', c4: 'var(--qi-cat-4)', mono: 'var(--qi-mono)' };
let n = 0;

export function mount(node) {
  node.classList.add('qi-ucp');
  node.innerHTML = `<div class="qi-fig">${scene(LIVE, `ucp${n++}`)}</div>`;
  node.querySelector('svg').classList.add('qi-svg');
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
