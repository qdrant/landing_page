/*
 * esci-shape island for the e-commerce search tutorial.
 *
 * Shows the shape of the Amazon ESCI slice used in the tutorial before any
 * filter touches it: how big it is, what kinds of products it holds, how price,
 * rating, and popularity are distributed, and what the slice cannot tell you.
 * The scatter shows 1,000 randomly sampled products placed by the first two
 * principal components of their 384-dimensional vectors. That projection keeps
 * only about 13 percent of the variance, so it shows rough neighborhoods, not
 * distances. Hovering a product loads its photo from Amazon's image CDN, only on
 * hover, so the page makes no request there until a reader asks for one.
 *
 * Real data: everything in static/articles_data/ecommerce-search/esci-shape.json,
 * computed from slice-000.parquet of the esci-products-embeddings bucket. No
 * pickup locations appear here because the tutorial simulates them later.
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/esci-shape.json';
const NS = 'http://www.w3.org/2000/svg';
const GROUP_VAR = ['--im-violet', '--im-teal', '--im-orange', '--im-sky', '--im-red', '--im-blue', '--im-dim'];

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
const pct = (v, digits = 0) => `${(v * 100).toFixed(digits)}%`;
const usd = (v) => `$${v.toFixed(v < 100 ? 2 : 0)}`;

export async function mount(node) {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
    data = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('esci-shape:', error);
    return;
  }

  const pts = data.points;
  const groups = data.groups;
  const state = { group: null, metric: 'price', hovered: null };

  node.classList.add('ece');
  node.replaceChildren();
  const lab = html('div', { class: 'ece-lab' });
  node.append(lab);

  /* ---- facts ------------------------------------------------------------------ */
  const facts = html('div', { class: 'ece-facts' });
  [
    [fmt(data.products), 'products in the slice'],
    [pct(data.in_stock), 'are in stock'],
    [fmt(data.unique_brands), 'distinct brands'],
    [pct(data.price_estimated), 'of prices are flagged as estimated'],
  ].forEach(([v, k]) => facts.append(html('div', { class: 'ece-fact' }, html('div', { class: 'ece-fact-v', text: v }), html('div', { class: 'ece-fact-k', text: k }))));

  /* ---- scatter ------------------------------------------------------------------ */
  const scatterPane = html('div', { class: 'ece-pane ece-pane--scatter' });
  scatterPane.append(
    html('div', { class: 'ece-pane-head' }, html('span', { class: 'ece-title', text: 'What is in it' }), html('span', { class: 'ece-sub', text: `${fmt(pts.length)} sampled products. Hover for the photo.` }))
  );
  const svg = el('svg', { class: 'ece-svg', viewBox: '0 0 100 100', role: 'img', 'aria-label': 'Sampled products placed by the first two principal components of their embeddings, colored by category group' });
  const dots = pts.map((p, i) => el('circle', { cx: (p[0] * 96 + 2).toFixed(2), cy: (98 - p[1] * 96).toFixed(2), r: 1, class: 'ece-pt', style: `--c:var(${GROUP_VAR[p[2]]})`, 'data-i': i }, svg));
  const ring = el('circle', { r: 2.8, class: 'ece-ring', visibility: 'hidden' }, svg);
  scatterPane.append(svg);
  const card = html('div', { class: 'ece-card', role: 'tooltip', hidden: '' });
  scatterPane.append(card);

  const legend = html('div', { class: 'ece-legend', role: 'group', 'aria-label': 'Filter by category group' });
  const legendButtons = groups.map(([name, count], gi) => {
    const b = html('button', { class: 'ece-key', type: 'button', 'aria-pressed': 'false' }, html('i', { class: 'ece-dot', style: `background:var(${GROUP_VAR[gi]})` }), html('span', { text: name }), html('span', { class: 'ece-key-n', text: pct(count / data.products) }));
    b.addEventListener('click', () => {
      state.group = state.group === gi ? null : gi;
      hideCard();
      render();
    });
    legend.append(b);
    return b;
  });
  scatterPane.append(legend);
  scatterPane.append(
    html('p', { class: 'ece-caption', text: `Position comes from a two-component projection of the 384-dimensional vectors, which keeps ${pct(data.explained[0] + data.explained[1])} of the variance. Read it as rough neighborhoods. Photos load from Amazon's image CDN only when you hover.` })
  );

  /* ---- distributions ---------------------------------------------------------------- */
  const distPane = html('div', { class: 'ece-pane ece-pane--dist' });
  const tabs = html('div', { class: 'ece-tabs', role: 'group', 'aria-label': 'Distribution' });
  const METRICS = [
    ['price', 'Price'],
    ['rating', 'Rating'],
    ['pop', 'Popularity'],
  ];
  const tabButtons = METRICS.map(([key, label]) => {
    const b = html('button', { class: 'ece-tab', type: 'button', 'aria-pressed': 'false', text: label });
    b.addEventListener('click', () => {
      state.metric = key;
      render();
    });
    tabs.append(b);
    return b;
  });
  const distHead = html('div', { class: 'ece-pane-head' }, html('span', { class: 'ece-title', text: 'How it is spread' }), tabs);
  const distSvg = el('svg', { class: 'ece-svg ece-svg--dist', viewBox: '0 0 320 270', role: 'img' });
  const distNote = html('p', { class: 'ece-note' });
  distPane.append(distHead, distSvg, distNote);

  /* ---- constraints ------------------------------------------------------------------- */
  const limits = html('div', { class: 'ece-limits' });
  const LIMITS = [
    ['No relevance judgments', 'ESCI products here have no labels, so the tutorial can show how filters and boosts change a ranking but cannot score it.'],
    ['Fashion only', `${pct(data.groups[0][1] / data.products)} clothing and ${pct(data.groups[1][1] / data.products)} shoes. ${pct(data.departments[0][1] / data.products)} are listed for women.`],
    ['Estimated prices', `${pct(data.price_estimated)} of prices carry an estimated flag, so the tutorial does not boost on price.`],
    ['One slice', `${fmt(data.products)} products, not the full catalog. The tutorial adds pickup locations later; they are simulated.`],
  ];
  LIMITS.forEach(([k, v]) => limits.append(html('div', { class: 'ece-limit' }, html('div', { class: 'ece-limit-k', text: k }), html('div', { class: 'ece-limit-v', text: v }))));

  const main = html('div', { class: 'ece-main' }, scatterPane, distPane);
  lab.append(facts, main, limits);

  /* ---- hover card ----------------------------------------------------------------------- */
  function showCard(i) {
    state.hovered = i;
    const p = pts[i];
    const image = html('div', { class: 'ece-photo', 'aria-hidden': 'true' });
    const img = html('img', { alt: '', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer', width: '72', height: '72' });
    img.addEventListener('error', () => image.classList.add('is-missing'));
    img.src = p[8].startsWith('http') ? p[8] : data.image_prefix + p[8];
    image.append(img);
    card.replaceChildren(
      image,
      html(
        'div',
        { class: 'ece-card-body' },
        html('div', { class: 'ece-card-name', text: p[3] }),
        html('div', { class: 'ece-card-meta', text: `${p[4]} · ${groups[p[2]][0]}` }),
        html('div', { class: 'ece-card-nums' }, html('span', { text: usd(p[5]) }), html('span', { text: `${p[7].toFixed(1)} stars` }), html('span', { class: p[6] ? 'is-ok' : '', text: p[6] ? 'in stock' : 'out of stock' }))
      )
    );
    card.hidden = false;
    ring.setAttribute('cx', dots[i].getAttribute('cx'));
    ring.setAttribute('cy', dots[i].getAttribute('cy'));
    ring.setAttribute('visibility', 'visible');
    const box = svg.getBoundingClientRect();
    const paneBox = scatterPane.getBoundingClientRect();
    const scale = Math.min(box.width, box.height) / 100;
    const cx = box.left - paneBox.left + box.width / 2 + (Number(dots[i].getAttribute('cx')) - 50) * scale;
    const cy = box.top - paneBox.top + box.height / 2 + (Number(dots[i].getAttribute('cy')) - 50) * scale;
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    const left = Math.max(8, Math.min(paneBox.width - w - 8, cx - w / 2));
    const top = cy + 16 + h > box.bottom - paneBox.top ? cy - h - 16 : cy + 16;
    card.style.left = `${left}px`;
    card.style.top = `${Math.max(8, top)}px`;
  }
  function hideCard() {
    state.hovered = null;
    card.hidden = true;
    card.replaceChildren();
    ring.setAttribute('visibility', 'hidden');
  }
  const nearest = (event) => {
    const box = svg.getBoundingClientRect();
    const scale = Math.min(box.width, box.height) / 100;
    const x = 50 + (event.clientX - (box.left + box.width / 2)) / scale;
    const y = 50 + (event.clientY - (box.top + box.height / 2)) / scale;
    let best = null;
    let bestD = 3 * 3;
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

  /* ---- histograms ------------------------------------------------------------------------ */
  function histogram(spec) {
    distSvg.replaceChildren();
    const W = 320;
    const H = 270;
    const L = 8;
    const R = 8;
    const T = 22;
    const B = 34;
    const bins = spec.hist;
    const max = Math.max(...bins);
    const bw = (W - L - R) / bins.length;
    const xAt = (u) => L + u * (W - L - R);
    bins.forEach((v, i) => {
      const h = (v / max) * (H - T - B);
      el('rect', { x: (L + i * bw + 1).toFixed(2), y: (H - B - h).toFixed(2), width: Math.max(bw - 2, 1).toFixed(2), height: h.toFixed(2), rx: 1.5, class: 'ece-bar' }, distSvg);
    });
    el('line', { x1: L, x2: W - R, y1: H - B, y2: H - B, class: 'ece-axis' }, distSvg);
    spec.ticks.forEach(([u, label]) => {
      el('line', { x1: xAt(u), x2: xAt(u), y1: H - B, y2: H - B + 4, class: 'ece-axis' }, distSvg);
      const t = el('text', { x: xAt(u), y: H - B + 18, 'text-anchor': u === 0 ? 'start' : u === 1 ? 'end' : 'middle', class: 'ece-tick' }, distSvg);
      t.textContent = label;
    });
    spec.marks.forEach(([u, label, cls], k) => {
      el('line', { x1: xAt(u), x2: xAt(u), y1: T - 4, y2: H - B, class: `ece-mark ${cls || ''}` }, distSvg);
      const t = el('text', { x: xAt(u) + (u > 0.8 ? -5 : 5), y: T + 6 + k * 15, 'text-anchor': u > 0.8 ? 'end' : 'start', class: 'ece-mark-text' }, distSvg);
      t.textContent = label;
    });
    distSvg.setAttribute('aria-label', spec.aria);
  }

  function distribution() {
    if (state.metric === 'price') {
      const p = data.price;
      const u = (v) => Math.log10(v) / 3;
      histogram({
        hist: p.hist,
        ticks: [[0, '$1'], [1 / 3, '$10'], [2 / 3, '$100'], [1, '$1,000']],
        marks: [[u(p.median), `median ${usd(p.median)}`], [u(p.p99), `p99 ${usd(p.p99)}`, 'is-dim']],
        aria: `Price histogram on a log scale. Median ${usd(p.median)}, 99th percentile ${usd(p.p99)}.`,
      });
      distNote.textContent = `The axis is logarithmic because the range runs from cents to ${usd(p.max).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}. Half the products cost under ${usd(p.median)}. A raw price in a score formula would let a few expensive items dominate, and ${pct(data.price_estimated)} of the prices are flagged as estimated, so the tutorial leaves price out of the boost.`;
    } else if (state.metric === 'rating') {
      const r = data.rating;
      const high = (r.hist[8] + r.hist[9]) / r.hist.reduce((a, b) => a + b, 0);
      histogram({
        hist: r.hist,
        ticks: [[0, '0'], [0.2, '1'], [0.4, '2'], [0.6, '3'], [0.8, '4'], [1, '5']],
        marks: [[r.median / 5, `median ${r.median.toFixed(1)}`]],
        aria: `Average rating histogram. Median ${r.median.toFixed(1)}.`,
      });
      distNote.textContent = `${pct(high)} of products sit between 4 and 5 stars, and the median is ${data.rating.median.toFixed(1)}. A rating separates the bad from the rest but says little about which good product to show first, and the median product has only ${fmt(data.reviews.median)} ratings behind it.`;
    } else {
      const q = data.pop;
      histogram({
        hist: q.hist,
        ticks: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']],
        marks: [[q.median, `median ${q.median.toFixed(2)}`], [q.p99, `p99 ${q.p99.toFixed(2)}`, 'is-dim']],
        aria: `Popularity histogram. Median ${q.median.toFixed(2)}, 99th percentile ${q.p99.toFixed(2)}.`,
      });
      distNote.textContent = `pop_norm is skewed toward zero. With the tutorial's weight of 0.10 a typical product gains about ${(0.1 * q.median).toFixed(2)} and one near the top gains about ${(0.1 * q.p99).toFixed(2)}, so popularity breaks near-ties without overruling similarity.`;
    }
  }

  function render() {
    dots.forEach((d, i) => d.setAttribute('class', state.group === null || pts[i][2] === state.group ? 'ece-pt' : 'ece-pt is-off'));
    legendButtons.forEach((b, gi) => b.setAttribute('aria-pressed', String(state.group === gi)));
    tabButtons.forEach((b, k) => b.setAttribute('aria-pressed', String(METRICS[k][0] === state.metric)));
    distribution();
  }

  render();
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
