/*
 * data-shape island for the e-commerce search tutorial.
 *
 * One card that shows the size and shape of both datasets before any geo filter
 * touches them. Left: Wayfair WANDS, with its headline numbers, a category
 * drill-down that marks where the tutorial's 1,123 judged "writing desk" products
 * sit, and its main constraints. Right: Amazon Reviews 2023, with its headline numbers, a
 * scatter of 1,000 sampled products (hover for the photo, click a group to
 * filter), and its main constraints.
 *
 * Real data: static/articles_data/ecommerce-search/wands-shape.json and
 * amazon-shape.json. The Amazon scatter is a two-component projection of the
 * 384-dimensional vectors that keeps about 13 percent of the variance, so it
 * shows rough neighborhoods. Hovering a product loads its photo from Amazon's
 * image CDN, only on hover.
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const WANDS_URL = '/articles_data/ecommerce-search/wands-shape.json';
const AMAZON_URL = '/articles_data/ecommerce-search/amazon-shape.json';
const NS = 'http://www.w3.org/2000/svg';
const GROUP_VAR = ['--im-violet', '--im-teal', '--im-orange', '--im-sky', '--im-red', '--im-blue', '--im-dim'];
const VB_W = 140;
const VB_H = 100;

function el(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.append(node);
  return node;
}

function html(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  for (const child of children) node.append(child);
  return node;
}

const fmt = (v) => v.toLocaleString('en-US');
const pct = (v) => `${Math.round(v * 100)}%`;
const usd = (v) => `$${v.toFixed(v < 100 ? 2 : 0)}`;

export async function mount(node) {
  let wands;
  let esci;
  try {
    const [a, b] = await Promise.all([fetch(WANDS_URL), fetch(AMAZON_URL)]);
    if (!a.ok || !b.ok) throw new Error(`Data request failed: ${a.status}, ${b.status}`);
    [wands, esci] = await Promise.all([a.json(), b.json()]);
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('data-shape:', error);
    return;
  }

  node.classList.add('ecd');
  node.replaceChildren();
  const lab = html('div', { class: 'ecd-lab' });
  node.append(lab);

  const stat = (v, k) => html('div', { class: 'ecd-stat' }, html('div', { class: 'ecd-stat-v', text: v }), html('div', { class: 'ecd-stat-k', text: k }));
  const tags = (list) => html('ul', { class: 'ecd-tags' }, ...list.map(([text, tip]) => html('li', { class: 'ecd-tag', text, title: tip })));
  const head = (name, tag) => html('div', { class: 'ecd-head' }, html('span', { class: 'ecd-name', text: name }), html('span', { class: 'ecd-kind', text: tag }));

  /* ---- WANDS ----------------------------------------------------------------- */
  const left = html('section', { class: 'ecd-col', 'aria-label': 'Wayfair WANDS' });
  const q = wands.q418;
  const crumbs = html('nav', { class: 'ecd-crumbs', 'aria-label': 'Category path' });
  const rows = html('ul', { class: 'ecd-rows' });
  left.append(
    head('Wayfair WANDS', 'Human-labeled'),
    html('div', { class: 'ecd-stats' }, stat(fmt(wands.products), 'products'), stat(fmt(wands.queries), 'queries'), stat(fmt(wands.judgments), 'judgments')),
    crumbs,
    rows,
    html('div', { class: 'ecd-legend' }, html('span', { class: 'ecd-key' }, html('i', { class: 'ecd-sw' }), document.createTextNode('All products')), html('span', { class: 'ecd-key' }, html('i', { class: 'ecd-sw ecd-sw--q' }), document.createTextNode(`Judged for “${q.text}”`))),
    tags([
      [`${pct(wands.missing.rating / wands.products)} have no rating`, `${fmt(wands.missing.rating)} of ${fmt(wands.products)} products have no average rating.`],
      [`${pct(wands.missing.description / wands.products)} have no description`, `${fmt(wands.missing.description)} products have an empty description, so the embedding text always includes the name.`],
      [`Query labels: ${pct(q.exact / q.products)} Exact vs ${pct(wands.labels.Exact / wands.judgments)} overall`, 'The tutorial query is unusually rich in Exact matches, which makes it a clean test of whether a ranking surfaces them.'],
    ])
  );

  let path = [wands.tree];
  function renderTree() {
    const here = path[path.length - 1];
    crumbs.replaceChildren();
    path.forEach((p, i) => {
      const last = i === path.length - 1;
      const b = html('button', { class: 'ecd-crumb', type: 'button', text: i === 0 ? 'All categories' : p[0] });
      if (last) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => {
        path = path.slice(0, i + 1);
        renderTree();
      });
      crumbs.append(b);
      if (!last) crumbs.append(html('span', { class: 'ecd-sep', text: '/', 'aria-hidden': 'true' }));
    });
    rows.replaceChildren();
    const kids = (here[3] || []).slice(0, 7);
    const max = Math.max(...kids.map((k) => k[1]), 1);
    for (const k of kids) {
      const open = Boolean(k[3] && k[3].length);
      const head0 = open ? html('button', { class: 'ecd-row-head', type: 'button' }) : html('div', { class: 'ecd-row-head' });
      head0.append(html('span', { class: 'ecd-row-name', text: k[0] }), html('span', { class: 'ecd-row-n', text: fmt(k[1]) }), html('span', { class: 'ecd-chev', text: open ? '›' : '', 'aria-hidden': 'true' }));
      if (open)
        head0.addEventListener('click', () => {
          path = [...path, k];
          renderTree();
        });
      const track = html('div', { class: 'ecd-track' }, html('i', { class: 'ecd-fill', style: `width:${((k[1] / max) * 100).toFixed(1)}%` }));
      if (k[2]) track.append(html('i', { class: 'ecd-fill ecd-fill--q', style: `width:${((k[2] / max) * 100).toFixed(2)}%`, title: `${fmt(k[2])} judged for the tutorial query` }));
      rows.append(html('li', { class: 'ecd-row' }, head0, track));
    }
  }

  /* ---- Amazon ------------------------------------------------------------------ */
  const right = html('section', { class: 'ecd-col', 'aria-label': 'Amazon Reviews 2023' });
  const pts = esci.points;
  const groups = esci.groups;
  const state = { group: null, hovered: null };
  const plot = html('div', { class: 'ecd-plot' });
  const svg = el('svg', { class: 'ecd-svg', viewBox: `0 0 ${VB_W} ${VB_H}`, role: 'img', 'aria-label': 'Sampled Amazon Reviews 2023 products placed by the first two principal components of their embeddings, colored by category group' });
  const dots = pts.map((p, i) => el('circle', { cx: (p[0] * (VB_W - 12) + 6).toFixed(2), cy: (VB_H - 6 - p[1] * (VB_H - 12)).toFixed(2), r: 1.1, class: 'ecd-pt', style: `--c:var(${GROUP_VAR[p[2]]})`, 'data-i': i }, svg));
  const ring = el('circle', { r: 3, class: 'ecd-ring', visibility: 'hidden' }, svg);
  const card = html('div', { class: 'ecd-card', role: 'tooltip', hidden: '' });
  plot.append(svg, card);
  const legend = html('div', { class: 'ecd-legend ecd-legend--groups', role: 'group', 'aria-label': 'Filter by category group' });
  const legendButtons = groups.map(([name, count], gi) => {
    const b = html('button', { class: 'ecd-chip', type: 'button', 'aria-pressed': 'false' }, html('i', { class: 'ecd-dot', style: `background:var(${GROUP_VAR[gi]})` }), document.createTextNode(`${name} ${pct(count / esci.products)}`));
    b.addEventListener('click', () => {
      state.group = state.group === gi ? null : gi;
      hideCard();
      render();
    });
    legend.append(b);
    return b;
  });
  right.append(
    head('Amazon Reviews 2023', 'Clothing, Shoes, Jewelry'),
    html('div', { class: 'ecd-stats' }, stat(fmt(esci.products), 'products'), stat(pct(esci.in_stock), 'in stock'), stat('384', 'dimensions')),
    plot,
    legend,
    tags([
      ['No relevance labels', 'The bucket has no judgments, so the tutorial can show how filters and boosts change a ranking but cannot score it.'],
      [`${pct(esci.price_estimated)} of prices estimated`, 'Prices carry an estimated flag, so the tutorial does not boost on price.'],
      [`${pct((esci.groups[0][1] + esci.groups[1][1]) / esci.products)} clothing and shoes`, `${pct(esci.departments[0][1] / esci.products)} are listed for women. This is one slice of the bucket, not the full catalog.`],
    ])
  );

  function showCard(i) {
    state.hovered = i;
    const p = pts[i];
    const photo = html('div', { class: 'ecd-photo', 'aria-hidden': 'true' });
    const img = html('img', { alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer', width: '72', height: '72' });
    img.addEventListener('error', () => photo.classList.add('is-missing'));
    img.src = p[8].startsWith('http') ? p[8] : esci.image_prefix + p[8];
    photo.append(img);
    card.replaceChildren(
      photo,
      html('div', { class: 'ecd-card-body' }, html('div', { class: 'ecd-card-name', text: p[3] }), html('div', { class: 'ecd-card-meta', text: `${p[4]} · ${groups[p[2]][0]}` }), html('div', { class: 'ecd-card-nums' }, html('span', { text: usd(p[5]) }), html('span', { text: `${p[7].toFixed(1)} stars` })))
    );
    card.hidden = false;
    ring.setAttribute('cx', dots[i].getAttribute('cx'));
    ring.setAttribute('cy', dots[i].getAttribute('cy'));
    ring.setAttribute('visibility', 'visible');
    const box = svg.getBoundingClientRect();
    const plotBox = plot.getBoundingClientRect();
    const scale = box.width / VB_W;
    const cx = box.left - plotBox.left + Number(dots[i].getAttribute('cx')) * scale;
    const cy = box.top - plotBox.top + Number(dots[i].getAttribute('cy')) * scale;
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    card.style.left = `${Math.max(6, Math.min(plotBox.width - w - 6, cx - w / 2))}px`;
    card.style.top = `${Math.max(6, cy + 16 + h > plotBox.height ? cy - h - 14 : cy + 16)}px`;
  }
  function hideCard() {
    state.hovered = null;
    card.hidden = true;
    card.replaceChildren();
    ring.setAttribute('visibility', 'hidden');
  }
  const nearest = (event) => {
    const box = svg.getBoundingClientRect();
    const scale = box.width / VB_W;
    const x = (event.clientX - box.left) / scale;
    const y = (event.clientY - box.top) / scale;
    let best = null;
    let bestD = 3.2 * 3.2;
    for (let i = 0; i < pts.length; i++) {
      if (state.group !== null && pts[i][2] !== state.group) continue;
      const d = (Number(dots[i].getAttribute('cx')) - x) ** 2 + (Number(dots[i].getAttribute('cy')) - y) ** 2;
      if (d < bestD) {
        best = i;
        bestD = d;
      }
    }
    return best;
  };
  svg.addEventListener('pointermove', (event) => {
    const i = nearest(event);
    if (i === null) hideCard();
    else if (i !== state.hovered) showCard(i);
  });
  svg.addEventListener('pointerdown', (event) => {
    const i = nearest(event);
    if (i === null) hideCard();
    else showCard(i);
  });
  svg.addEventListener('pointerleave', hideCard);

  function render() {
    dots.forEach((d, i) => d.setAttribute('class', state.group === null || pts[i][2] === state.group ? 'ecd-pt' : 'ecd-pt is-off'));
    legendButtons.forEach((b, gi) => b.setAttribute('aria-pressed', String(state.group === gi)));
  }

  lab.append(left, right);
  renderTree();
  render();
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
