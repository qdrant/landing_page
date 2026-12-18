/*
 * score-lab island for the e-commerce search tutorial.
 *
 * The reader changes the free-returns weight and the proximity weight and sees
 * how the final score of each result is built from three parts: the vector
 * similarity, the free-returns bonus, and the proximity bonus. The ranking is
 * the formula query of the tutorial, computed in the browser:
 *
 *   score = similarity + returns_weight * free_returns + geo_weight * decay(distance)
 *
 * with decay(d) = exp(ln(0.5) * (d / 5000 m)^2), the Gaussian decay of the
 * tutorial (scale 5 km, midpoint 0.5), over the products that pass the stock and
 * 15 km pickup requirements from the default shopper location. The numbers match
 * the notebook run: with the tutorial weights (0.08 and 0.15) the top five are
 * products 18777, 24264, 12456, 32394, and 9000.
 *
 * Real data: product names, WANDS labels, and the cosine similarity to the query
 * from BGE small English v1.5, exported from the companion notebook run
 * (static/articles_data/ecommerce-search/wands-418.json). Simulated, as in the
 * tutorial: pickup coordinates, stock, and free returns.
 *
 * NDCG@5 follows the notebook: gain 2^grade - 1 (Exact 2, Partial 1,
 * Irrelevant 0), discount log2(rank + 1), normalized by the best top five of the
 * same eligible pool.
 *
 * Styles read the --im-* tokens of the immersive layout, so this island belongs
 * inside that layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const NS = 'http://www.w3.org/2000/svg';
const LABELS = ['Irrelevant', 'Partial', 'Exact'];
const MAX_DISTANCE_M = 15000;
const DISTANCE_SCALE_M = 5000;
const SHOWN = 8;
// The same ranges and steps as the weight sliders of the idea maps.
const RETURNS_MAX = 0.3;
const GEO_MAX = 0.5;
const PRESETS = [
  ['Similarity only', 0, 0],
  ['Tutorial weights', 0.08, 0.15],
];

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

function el(tag, attrs = {}, parent) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (parent) parent.append(node);
  return node;
}

function haversine(lat1, lon1, lat2, lon2) {
  const a1 = (lat1 * Math.PI) / 180;
  const a2 = (lat2 * Math.PI) / 180;
  const dl = a2 - a1;
  const dn = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dl / 2) ** 2 + Math.cos(a1) * Math.cos(a2) * Math.sin(dn / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const decay = (meters) => Math.exp(Math.log(0.5) * (meters / DISTANCE_SCALE_M) ** 2);
const dcg = (grades) => grades.reduce((sum, g, rank) => sum + (2 ** g - 1) / Math.log2(rank + 2), 0);

export async function mount(node) {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
    data = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('score-lab:', error);
    return;
  }

  // Candidates: stock and pickup radius, as in the tutorial's eligibility filter.
  const [lat0, lon0] = data.origin;
  const pool = [];
  for (let i = 0; i < data.id.length; i++) {
    if (data.lat[i] === null || (data.flags[i] & 1) === 0) continue;
    const d = haversine(lat0, lon0, data.lat[i], data.lon[i]);
    if (d > MAX_DISTANCE_M) continue;
    pool.push({
      id: data.id[i],
      name: data.name[i],
      label: data.label[i],
      sim: data.sim[i],
      ret: (data.flags[i] >> 1) & 1,
      d,
      decay: decay(d),
    });
  }
  const simOrder = pool.slice().sort((a, b) => b.sim - a.sim);
  simOrder.forEach((p, r) => {
    p.simRank = r + 1;
  });
  const idealDcg = dcg(
    pool
      .map((p) => p.label)
      .sort((a, b) => b - a)
      .slice(0, 5)
  );

  const state = { returns: 0.08, geo: 0.15 };

  /* ---- DOM ---------------------------------------------------------------- */
  node.classList.add('ecs');
  node.replaceChildren();
  const lab = html('div', { class: 'ecs-lab' });
  node.append(lab);

  const bar = html('div', { class: 'ecs-bar' });
  const mkSlider = (label, key, max, ariaLabel) => {
    const input = html('input', { type: 'range', min: '0', max: String(max), step: '0.01', 'aria-label': ariaLabel });
    const value = html('span', { class: 'ecs-val' });
    input.addEventListener('input', () => {
      state[key] = Number(input.value);
      render();
    });
    const group = html('div', { class: 'ecs-slider' }, html('span', { class: 'ecs-label', text: label }), html('div', { class: 'ecs-slider-row' }, input, value));
    return { group, input, value };
  };
  const returnsCtl = mkSlider('Free returns weight', 'returns', RETURNS_MAX, 'Free returns bonus weight');
  const geoCtl = mkSlider('Proximity weight', 'geo', GEO_MAX, 'Proximity bonus weight');
  const presetGroup = html('div', { class: 'ecs-grp' });
  const presetChips = html('div', { class: 'ecs-chips', role: 'group', 'aria-label': 'Weight presets' });
  const presetButtons = PRESETS.map(([name, r, g]) => {
    const b = html('button', { class: 'ecs-chip', type: 'button', 'aria-pressed': 'false', text: name });
    b.addEventListener('click', () => {
      state.returns = r;
      state.geo = g;
      render();
    });
    presetChips.append(b);
    return b;
  });
  presetGroup.append(presetChips);
  bar.append(presetGroup, returnsCtl.group, geoCtl.group);

  const formula = html('div', { class: 'ecs-formula' });
  const formulaRule = html('div', { class: 'ecs-formula-rule' });
  formulaRule.append(
    html('span', { class: 'ecs-f-k', text: 'score' }),
    document.createTextNode(' = '),
    html('span', { class: 'ecs-f-s0', text: 'similarity' }),
    document.createTextNode(' + '),
    html('span', { class: 'ecs-f-s1', text: 'returns weight × free returns' }),
    document.createTextNode(' + '),
    html('span', { class: 'ecs-f-s2', text: 'proximity weight × decay' })
  );
  const formulaLive = html('div', { class: 'ecs-formula-live' });
  formula.append(
    formulaRule,
    html('div', { class: 'ecs-formula-note', text: 'free returns is 1 or 0, and decay = 0.5 ^ ((distance / 5 km) ^ 2), which is 1 at the shopper and 0.5 at 5 km.' }),
    formulaLive
  );

  const body = html('div', { class: 'ecs-body' });
  const left = html('div', { class: 'ecs-pane' });
  const right = html('div', { class: 'ecs-pane' });
  left.append(
    html('div', { class: 'ecs-pane-head' }, html('span', { class: 'ecs-title', text: 'Top 8 by final score' }))
  );
  const rows = html('ol', { class: 'ecs-rows' });
  left.append(rows);
  const axis = html('div', { class: 'ecs-axis' });
  left.append(axis);
  const legend = html('div', { class: 'ecs-legend' });
  [
    ['ecs-s0', 'Similarity'],
    ['ecs-s1', 'Free-returns bonus'],
    ['ecs-s2', 'Proximity bonus'],
  ].forEach(([cls, text]) => legend.append(html('span', { class: 'ecs-key' }, html('i', { class: `ecs-swatch ${cls}` }), document.createTextNode(text))));
  left.append(legend);

  right.append(
    html('div', { class: 'ecs-pane-head' }, html('span', { class: 'ecs-title', text: 'Proximity decay' }))
  );
  const W = 320;
  const H = 210;
  const M = { l: 40, r: 12, t: 12, b: 36 };
  const XMAX = 20;
  const sx = (km) => M.l + (km / XMAX) * (W - M.l - M.r);
  const sy = (v) => M.t + (1 - v) * (H - M.t - M.b);
  const curve = el('svg', { class: 'ecs-svg', viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Proximity decay: the bonus is highest at the shopper and falls to half at 5 kilometers. Products beyond 15 kilometers are excluded by the filter.' });
  el('rect', { x: sx(15), y: M.t, width: sx(XMAX) - sx(15), height: H - M.t - M.b, class: 'ecs-excluded' }, curve);
  for (const v of [0, 0.5, 1]) {
    el('line', { x1: M.l, x2: W - M.r, y1: sy(v), y2: sy(v), class: 'ecs-grid' }, curve);
    const t = el('text', { x: M.l - 8, y: sy(v) + 4, class: 'ecs-tick', 'text-anchor': 'end' }, curve);
    t.textContent = v === 0 ? '0' : v === 1 ? '1' : '0.5';
  }
  for (const km of [0, 5, 10, 15, 20]) {
    const t = el('text', { x: sx(km), y: H - M.b + 18, class: 'ecs-tick', 'text-anchor': 'middle' }, curve);
    t.textContent = `${km}`;
  }
  const xl = el('text', { x: (M.l + W - M.r) / 2, y: H - 4, class: 'ecs-tick', 'text-anchor': 'middle' }, curve);
  xl.textContent = 'Distance from shopper (km)';
  let d = '';
  for (let k = 0; k <= 200; k++) {
    const km = (k / 200) * XMAX;
    d += `${k ? 'L' : 'M'}${sx(km).toFixed(1)} ${sy(decay(km * 1000)).toFixed(1)}`;
  }
  el('path', { d, class: 'ecs-curve' }, curve);
  el('line', { x1: sx(15), x2: sx(15), y1: M.t, y2: H - M.b, class: 'ecs-cutoff' }, curve);
  const ct = el('text', { x: sx(15) + 6, y: M.t + 14, class: 'ecs-note' }, curve);
  ct.textContent = 'Filtered out';
  const hl = el('line', { x1: M.l, x2: sx(5), y1: sy(0.5), y2: sy(0.5), class: 'ecs-half' }, curve);
  hl.setAttribute('stroke-dasharray', '3 3');
  const ht = el('text', { x: sx(5) + 6, y: sy(0.5) - 6, class: 'ecs-note' }, curve);
  ht.textContent = 'Half the bonus at 5 km';
  const dotLayer = el('g', {}, curve);
  right.append(curve);
  const metrics = html('div', { class: 'ecs-metrics' });
  right.append(metrics);
  body.append(left, right);
  const status = html('div', { class: 'ecs-sr', role: 'status', 'aria-live': 'polite' });
  lab.append(bar, formula, body, status);

  /* ---- render --------------------------------------------------------------- */
  const fmt = (v, p = 4) => v.toFixed(p);
  function render() {
    const scored = pool
      .map((p) => ({ p, rb: state.returns * p.ret, gb: state.geo * p.decay }))
      .map((s) => ({ ...s, score: s.p.sim + s.rb + s.gb }))
      .sort((a, b) => b.score - a.score);
    const top = scored.slice(0, SHOWN);
    const maxTotal = Math.max(...top.map((s) => s.score));
    const domain = Math.max(1.2, Math.ceil(maxTotal * 5) / 5);

    rows.replaceChildren();
    top.forEach((s, i) => {
      const moved = s.p.simRank - (i + 1);
      const change = moved > 0 ? `▲ ${moved}` : moved < 0 ? `▼ ${-moved}` : '=';
      const seg = (v, cls) => html('span', { class: `ecs-seg ${cls}`, style: `width:${((v / domain) * 100).toFixed(2)}%` });
      const track = html('span', { class: 'ecs-track' }, seg(s.p.sim, 'ecs-s0'), seg(s.rb, 'ecs-s1'), seg(s.gb, 'ecs-s2'));
      rows.append(
        html(
          'li',
          { class: 'ecs-row', title: `Product ${s.p.id}: similarity ${fmt(s.p.sim)}, returns ${fmt(s.rb)}, proximity ${fmt(s.gb)}, distance ${(s.p.d / 1000).toFixed(1)} km` },
          html('span', { class: 'ecs-rank', text: String(i + 1) }),
          html('span', { class: 'ecs-main' }, html('span', { class: 'ecs-name-row' }, html('span', { class: 'ecs-name', text: s.p.name }), html('span', { class: `ecs-badge l${s.p.label}`, text: LABELS[s.p.label] })), track),
          html('span', { class: 'ecs-score', text: fmt(s.score) }),
          html('span', { class: `ecs-change${moved > 0 ? ' is-up' : moved < 0 ? ' is-down' : ''}`, text: change, 'aria-label': moved === 0 ? 'Same rank as similarity only' : `Similarity-only rank was ${s.p.simRank}` })
        )
      );
    });
    axis.replaceChildren(html('span', { text: '0' }), html('span', { text: `score ${domain.toFixed(1)}` }));

    dotLayer.replaceChildren();
    top.forEach((s, i) => {
      const x = sx(s.p.d / 1000);
      const y = sy(s.p.decay);
      const dot = el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 4.5, class: `ecs-dot l${s.p.label}` }, dotLayer);
      const tip = el('title', {}, dot);
      tip.textContent = `Result ${i + 1}: ${(s.p.d / 1000).toFixed(1)} km`;
    });

    const lead = top[0];
    formulaLive.replaceChildren(
      html('span', { class: 'ecs-f-lead', text: 'Result 1:' }),
      document.createTextNode(` ${fmt(lead.p.sim)} + ${state.returns.toFixed(2)} × ${lead.p.ret} + ${state.geo.toFixed(2)} × ${lead.p.decay.toFixed(4)} = `),
      html('strong', { text: fmt(lead.score) })
    );

    const top5 = scored.slice(0, 5);
    const ndcg = idealDcg ? dcg(top5.map((s) => s.p.label)) / idealDcg : 0;
    const exact = top5.filter((s) => s.p.label === 2).length;
    const baseTop5 = new Set(simOrder.slice(0, 5).map((p) => p.id));
    const fresh = top5.filter((s) => !baseTop5.has(s.p.id)).length;
    const metric = (v, k) => html('div', { class: 'ecs-metric' }, html('div', { class: 'ecs-metric-v', text: v }), html('div', { class: 'ecs-metric-k', text: k }));
    metrics.replaceChildren(
      metric(ndcg.toFixed(2), 'NDCG@5 against WANDS labels'),
      metric(`${exact} of 5`, 'Exact matches in the top 5'),
      metric(`${fresh} of 5`, 'top 5 products not in the similarity-only top 5')
    );

    returnsCtl.input.value = String(state.returns);
    geoCtl.input.value = String(state.geo);
    returnsCtl.value.textContent = state.returns.toFixed(2);
    geoCtl.value.textContent = state.geo.toFixed(2);
    presetButtons.forEach((b, k) => b.setAttribute('aria-pressed', String(Math.abs(PRESETS[k][1] - state.returns) < 0.005 && Math.abs(PRESETS[k][2] - state.geo) < 0.005)));
    status.textContent = `Returns weight ${state.returns.toFixed(2)}, proximity weight ${state.geo.toFixed(2)}. First result: ${top[0].p.name}, score ${fmt(top[0].score)}. NDCG@5 ${ndcg.toFixed(2)}. ${fresh} of the top 5 are not in the similarity-only top 5.`;
  }

  render();
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
