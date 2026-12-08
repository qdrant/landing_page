/*
 * wands-shape island for the e-commerce search tutorial.
 *
 * Shows the shape of the Wayfair WANDS dataset before the tutorial narrows it to
 * one query: how many products, queries, and judgments there are, where the
 * products sit in the category tree, how the Exact, Partial, and Irrelevant
 * labels are balanced overall and for the tutorial's query, how many judgments a
 * typical query has, and how much of each field is missing. The reader drills
 * into the category tree and sees where the tutorial's 1,123 judged products sit.
 *
 * Real data: static/articles_data/ecommerce-search/wands-shape.json, computed
 * from the WANDS product, query, and label files. Categories with fewer than 60
 * products are left out of the tree and four levels are kept.
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-shape.json';
const NS = 'http://www.w3.org/2000/svg';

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

export async function mount(node) {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
    data = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('wands-shape:', error);
    return;
  }

  node.classList.add('ecw');
  node.replaceChildren();
  const lab = html('div', { class: 'ecw-lab' });
  node.append(lab);

  /* ---- facts ------------------------------------------------------------------- */
  const facts = html('div', { class: 'ecw-facts' });
  [
    [fmt(data.products), 'products'],
    [fmt(data.queries), 'search queries'],
    [fmt(data.judgments), 'relevance judgments'],
    [`${data.categories_top} / ${fmt(data.classes)}`, 'top-level categories / product classes'],
  ].forEach(([v, k]) => facts.append(html('div', { class: 'ecw-fact' }, html('div', { class: 'ecw-fact-v', text: v }), html('div', { class: 'ecw-fact-k', text: k }))));

  /* ---- category drill-down ------------------------------------------------------------ */
  const treePane = html('div', { class: 'ecw-pane' });
  const crumbs = html('nav', { class: 'ecw-crumbs', 'aria-label': 'Category path' });
  const rows = html('ul', { class: 'ecw-rows' });
  treePane.append(
    html('div', { class: 'ecw-pane-head' }, html('span', { class: 'ecw-title', text: 'Where the products live' }), html('span', { class: 'ecw-sub', text: 'Click a category to go deeper' })),
    crumbs,
    rows,
    html('div', { class: 'ecw-legend' }, html('span', { class: 'ecw-key' }, html('i', { class: 'ecw-swatch' }), document.createTextNode('products in the category')), html('span', { class: 'ecw-key' }, html('i', { class: 'ecw-swatch ecw-swatch--q' }), document.createTextNode(`products judged for “${data.q418.text}”`)))
  );

  let path = [data.tree];
  function renderTree() {
    const node0 = path[path.length - 1];
    crumbs.replaceChildren();
    path.forEach((p, i) => {
      const last = i === path.length - 1;
      const b = html('button', { class: 'ecw-crumb', type: 'button', text: i === 0 ? 'All' : p[0] });
      if (last) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => {
        path = path.slice(0, i + 1);
        renderTree();
      });
      crumbs.append(b);
      if (!last) crumbs.append(html('span', { class: 'ecw-sep', text: '/', 'aria-hidden': 'true' }));
    });
    rows.replaceChildren();
    const kids = node0[3] || [];
    const max = Math.max(...kids.map((k) => k[1]), 1);
    const shown = kids.slice(0, 9);
    for (const k of shown) {
      const canOpen = Boolean(k[3] && k[3].length);
      const row = html('li', { class: 'ecw-row' });
      const head = canOpen ? html('button', { class: 'ecw-row-head', type: 'button' }) : html('div', { class: 'ecw-row-head' });
      head.append(html('span', { class: 'ecw-row-name', text: k[0] }), html('span', { class: 'ecw-row-n', text: `${fmt(k[1])} · ${pct(k[1] / node0[1])}` }));
      if (canOpen) {
        head.addEventListener('click', () => {
          path = [...path, k];
          renderTree();
        });
        head.append(html('span', { class: 'ecw-chev', text: '›', 'aria-hidden': 'true' }));
      }
      const track = html('div', { class: 'ecw-track' });
      track.append(html('i', { class: 'ecw-fill', style: `width:${((k[1] / max) * 100).toFixed(1)}%` }));
      if (k[2]) track.append(html('i', { class: 'ecw-fill ecw-fill--q', style: `width:${((k[2] / max) * 100).toFixed(2)}%`, title: `${fmt(k[2])} judged for the tutorial query` }));
      row.append(head, track);
      rows.append(row);
    }
    if (kids.length > shown.length) rows.append(html('li', { class: 'ecw-more', text: `${kids.length - shown.length} smaller categories not shown` }));
    if (!kids.length) rows.append(html('li', { class: 'ecw-more', text: 'No deeper categories above 60 products.' }));
  }

  /* ---- judgments -------------------------------------------------------------------------- */
  const judgePane = html('div', { class: 'ecw-pane' });
  judgePane.append(html('div', { class: 'ecw-pane-head' }, html('span', { class: 'ecw-title', text: 'How the products were judged' }), html('span', { class: 'ecw-sub', text: 'Labels come from human annotators' })));

  const LABELS = [
    ['Exact', 'ecw-seg--exact'],
    ['Partial', 'ecw-seg--partial'],
    ['Irrelevant', 'ecw-seg--irr'],
  ];
  function stacked(title, counts, total, note) {
    const block = html('div', { class: 'ecw-stack' });
    block.append(html('div', { class: 'ecw-stack-head' }, html('span', { class: 'ecw-stack-title', text: title }), html('span', { class: 'ecw-stack-note', text: note })));
    const bar = html('div', { class: 'ecw-bar', role: 'img', 'aria-label': `${title}: ${LABELS.map(([l], i) => `${l} ${pct(counts[i] / total)}`).join(', ')}` });
    LABELS.forEach(([label, cls], i) => bar.append(html('span', { class: `ecw-seg ${cls}`, style: `flex:${counts[i]}`, text: counts[i] / total > 0.07 ? pct(counts[i] / total) : '' })));
    block.append(bar);
    return block;
  }
  const lab0 = data.labels;
  const q = data.q418;
  judgePane.append(
    stacked('All 480 queries', [lab0.Exact, lab0.Partial, lab0.Irrelevant], data.judgments, `${fmt(data.judgments)} judgments`),
    stacked(`“${q.text}”`, [q.exact, q.partial, q.irrelevant], q.products, `${fmt(q.products)} products`)
  );
  const lg = html('div', { class: 'ecw-legend' });
  LABELS.forEach(([label, cls]) => lg.append(html('span', { class: 'ecw-key' }, html('i', { class: `ecw-swatch ${cls}` }), document.createTextNode(label))));
  judgePane.append(lg);

  // Judged products per query, on a log axis.
  const jq = data.judged_per_query;
  const W = 300;
  const H = 96;
  const L = 8;
  const R = 8;
  const xs = (v) => L + (Math.log10(v) / Math.log10(jq.max)) * (W - L - R);
  const strip = el('svg', { class: 'ecw-strip', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Judged products per query on a log axis: minimum ${jq.min}, median ${jq.median}, maximum ${fmt(jq.max)}. The tutorial query has ${fmt(q.products)}.` });
  el('line', { x1: L, x2: W - R, y1: 52, y2: 52, class: 'ecw-axis' }, strip);
  [1, 10, 100, 1000].forEach((v) => {
    el('line', { x1: xs(v), x2: xs(v), y1: 48, y2: 56, class: 'ecw-axis' }, strip);
    const t = el('text', { x: xs(v), y: 78, 'text-anchor': v === 1 ? 'start' : 'middle', class: 'ecw-tick' }, strip);
    t.textContent = fmt(v);
  });
  el('rect', { x: xs(jq.p25), y: 44, width: xs(jq.p75) - xs(jq.p25), height: 16, rx: 3, class: 'ecw-iqr' }, strip);
  el('line', { x1: xs(jq.median), x2: xs(jq.median), y1: 40, y2: 64, class: 'ecw-median' }, strip);
  el('circle', { cx: xs(jq.min), cy: 52, r: 3, class: 'ecw-end' }, strip);
  el('circle', { cx: xs(jq.max), cy: 52, r: 3, class: 'ecw-end' }, strip);
  el('circle', { cx: xs(q.products), cy: 52, r: 5, class: 'ecw-q' }, strip);
  const t1 = el('text', { x: xs(jq.median), y: 30, 'text-anchor': 'middle', class: 'ecw-mark-text' }, strip);
  t1.textContent = `median ${fmt(jq.median)}`;
  const t2 = el('text', { x: xs(q.products) + 8, y: 14, 'text-anchor': 'end', class: 'ecw-mark-text ecw-mark-text--q' }, strip);
  t2.textContent = `tutorial query ${fmt(q.products)}`;
  el('line', { x1: xs(q.products), x2: xs(q.products), y1: 18, y2: 46, class: 'ecw-leader' }, strip);
  judgePane.append(html('div', { class: 'ecw-stack-head' }, html('span', { class: 'ecw-stack-title', text: 'Judged products per query' }), html('span', { class: 'ecw-stack-note', text: 'log scale, box shows the middle half' })), strip);
  judgePane.append(
    html('p', { class: 'ecw-note', text: `Most judgments are Partial (${pct(lab0.Partial / data.judgments)}), and queries range from ${jq.min} to ${fmt(jq.max)} judged products. The tutorial's query is unusually rich in Exact matches (${pct(q.exact / q.products)} against ${pct(lab0.Exact / data.judgments)} overall), which makes it a clean test of whether a ranking surfaces them.` })
  );

  /* ---- coverage -------------------------------------------------------------------------- */
  const cover = html('div', { class: 'ecw-cover' });
  [
    ['Category path', data.missing.category],
    ['Product class', data.missing.class],
    ['Description', data.missing.description],
    ['Average rating', data.missing.rating],
  ].forEach(([k, missing]) => {
    const have = 1 - missing / data.products;
    cover.append(
      html(
        'div',
        { class: 'ecw-cov' },
        html('div', { class: 'ecw-cov-k', text: k }),
        html('div', { class: 'ecw-cov-v', text: `${pct(have)} filled` }),
        html('div', { class: 'ecw-track', role: 'img', 'aria-label': `${k}: ${fmt(missing)} of ${fmt(data.products)} products are missing it` }, html('i', { class: 'ecw-fill', style: `width:${(have * 100).toFixed(1)}%` })),
        html('div', { class: 'ecw-cov-n', text: `${fmt(missing)} missing` })
      )
    );
  });

  lab.append(facts, html('div', { class: 'ecw-main' }, treePane, judgePane), cover);
  renderTree();
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
