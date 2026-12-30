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
 * 15 km pickup requirements from the default shopper location.
 *
 * Real data: product names, WANDS labels, and the cosine similarity to the query
 * from BGE small English v1.5, stored in the static fixture
 * (static/articles_data/ecommerce-search/wands-418.json). Simulated, as in the
 * tutorial: pickup coordinates, stock, and free returns.
 *
 * Colors follow the documentation theme.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const NS = 'http://www.w3.org/2000/svg';
const MAX_DISTANCE_M = 15000;
const CANDIDATES = 25; // Same prefetch limit as rank_offers in the tutorial.
const SHOWN = 5;
const RETURNS_MAX = 0.3;
const GEO_MAX = 0.5;

// Steps can load in any order. Reuse earlier edits as the Python script does.
let returnsWeight = 0.08;
let refreshProximity;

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

// All three profiles have a midpoint of 0.5 at one scale.
const profiles = {
  GaussDecayExpression: x => 0.5 ** (x * x),
  ExpDecayExpression: x => 0.5 ** x,
  LinDecayExpression: x => Math.max(0, 1 - 0.5 * x),
};

function offerName(offer) {
  const name = offer.name.replace(/ writing desk.*/, '');
  return name[0].toUpperCase() + name.slice(1);
}

// Step 3 isolates a single bonus. Keep the candidates and their original
// scores fixed so every rank change can be traced to the returns policy.
function mountReturns(node, code, pool) {
  const results = html('div', { class: 'ecs-pane ecs-returns' });
  const summary = html('div', { class: 'ecs-summary', role: 'status' });
  const table = html('table', { class: 'ecs-offers' });
  const head = html('tr');
  for (const title of ['Rank', 'Offer', 'Score']) {
    head.append(html('th', { scope: 'col', text: title }));
  }
  const body = html('tbody');
  table.append(html('thead', {}, head), body);
  results.append(html('span', { class: 'ecs-title', text: 'Top 5 by final score' }), table, summary);
  node.replaceChildren(html('div', { class: 'ecs-lab ecs-body' },
    html('div', { class: 'ecs-pane' }, html('span', { class: 'ecs-title', text: 'Boost free returns' }), code),
    results
  ));

  code.configure({
    returns_weight: { label: 'Free returns weight', min: 0, max: RETURNS_MAX, decimals: 2 },
  }, ({ returns_weight: weight }) => {
    returnsWeight = weight;
    refreshProximity?.();
    const top = pool.map(p => ({ ...p, score: p.sim + weight * p.ret }))
      .sort((a, b) => b.score - a.score).slice(0, SHOWN);
    body.replaceChildren(...top.map((p, i) => {
      const rank = i + 1;
      const change = p.simRank === rank ? String(rank) : `${p.simRank} → ${rank}`;
      const offer = html('th', { scope: 'row', text: offerName(p), title: p.name });
      if (p.ret) offer.append(html('span', { class: 'ecs-perk', text: 'Free returns' }));
      return html('tr', {},
        html('td', { text: change, 'aria-label': `Rank ${p.simRank} before boosting, ${rank} after` }),
        offer,
        html('td', { text: p.score.toFixed(3) })
      );
    }));

    const preferred = top.find(p => p.ret);
    summary.textContent = weight === 0
      ? 'With no bonus, similarity alone determines the order.'
      : `${offerName(preferred)}: ${preferred.sim.toFixed(3)} + ${weight.toFixed(2)} = ${preferred.score.toFixed(3)}`;
  });
}

export async function mount(node, { options }) {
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
  const eligible = [];
  for (let i = 0; i < data.id.length; i++) {
    if (data.lat[i] === null || (data.flags[i] & 1) === 0) continue;
    const d = haversine(lat0, lon0, data.lat[i], data.lon[i]);
    if (d > MAX_DISTANCE_M) continue;
    eligible.push({
      id: data.id[i],
      name: data.name[i],
      sim: data.sim[i],
      ret: (data.flags[i] >> 1) & 1,
      d,
    });
  }

  const pool = eligible.sort((a, b) => b.sim - a.sim).slice(0, CANDIDATES);
  const code = node.querySelector('qdrant-live-code');
  node.classList.add('ecs');
  if (options.mode === 'returns') {
    pool.forEach((p, r) => { p.simRank = r + 1; });
    mountReturns(node, code, pool);
    node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
    return;
  }

  node.replaceChildren();
  const lab = html('div', { class: 'ecs-lab' });
  node.append(lab);

  const body = html('div', { class: 'ecs-body' });
  const formula = html('div', { class: 'ecs-pane ecs-formula' });
  const formulaLive = html('div', { class: 'ecs-formula-live' });
  formula.append(html('span', { class: 'ecs-title', text: 'Boost nearby offers' }), code, formulaLive);
  const results = html('div', { class: 'ecs-pane' });
  results.append(html('span', { class: 'ecs-title', text: 'Top 5 by final score' }));

  const rows = html('ol', { class: 'ecs-rows' });
  results.append(rows);
  const legend = html('div', { class: 'ecs-legend' });
  const returnsLabel = document.createTextNode('');
  [
    ['ecs-s0', 'Similarity'],
    ['ecs-s1', returnsLabel],
    ['ecs-s2', 'Proximity bonus'],
  ].forEach(([cls, text]) => legend.append(html('span', { class: 'ecs-key' }, html('i', { class: `ecs-swatch ${cls}` }), text)));
  results.append(legend);

  results.append(html('span', { class: 'ecs-title', text: 'Share of proximity bonus' }));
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
  const path = el('path', { class: 'ecs-curve' }, curve);
  el('line', { x1: sx(15), x2: sx(15), y1: M.t, y2: H - M.b, class: 'ecs-cutoff' }, curve);
  const ct = el('text', { x: sx(15) + 6, y: M.t + 14, class: 'ecs-note' }, curve);
  ct.textContent = 'Filtered out';
  const hl = el('line', { x1: M.l, x2: sx(5), y1: sy(0.5), y2: sy(0.5), class: 'ecs-half' }, curve);
  hl.setAttribute('stroke-dasharray', '3 3');
  const ht = el('text', { x: sx(5) + 6, y: sy(0.5) - 6, class: 'ecs-note' }, curve);

  const dotLayer = el('g', {}, curve);
  results.append(curve);
  body.append(formula, results);
  const status = html('div', { class: 'ecs-sr', role: 'status', 'aria-live': 'polite' });
  lab.append(body, status);

  /* ---- render --------------------------------------------------------------- */
  const fmt = (v, p = 3) => v.toFixed(p);
  function render({ proximity_weight: geo, scale_m, decay }) {
    const share = meters => profiles[decay](meters / scale_m);
    const half = scale_m / 1000;
    hl.setAttribute('x2', sx(half));
    ht.setAttribute('x', sx(half) + (half > 7 ? -6 : 6));
    ht.setAttribute('text-anchor', half > 7 ? 'end' : 'start');
    ht.textContent = `50% at ${half} km`;
    curve.setAttribute('aria-label', `Half the proximity bonus remains at ${half} km. Offers beyond 15 km are excluded.`);
    path.setAttribute('d', Array.from({ length: 201 }, (_, i) => {
      const km = i * XMAX / 200;
      return `${i ? 'L' : 'M'}${sx(km).toFixed(1)} ${sy(share(km * 1000)).toFixed(1)}`;
    }).join(''));

    const top = pool
      .map((p) => ({ p, rb: returnsWeight * p.ret, gb: geo * share(p.d) }))
      .map((s) => ({ ...s, score: s.p.sim + s.rb + s.gb }))
      .sort((a, b) => b.score - a.score)
      .slice(0, SHOWN);
    const maxTotal = Math.max(...top.map((s) => s.score));
    const domain = Math.max(1.2, Math.ceil(maxTotal * 5) / 5);

    rows.replaceChildren();
    top.forEach((s, i) => {
      const seg = (v, cls) => html('span', { class: `ecs-seg ${cls}`, style: `width:${((v / domain) * 100).toFixed(2)}%` });
      const track = html('span', { class: 'ecs-track' }, seg(s.p.sim, 'ecs-s0'), seg(s.rb, 'ecs-s1'), seg(s.gb, 'ecs-s2'));
      rows.append(
        html(
          'li',
          { class: 'ecs-row', title: `Product ${s.p.id}: similarity ${fmt(s.p.sim)}, returns ${fmt(s.rb)}, proximity ${fmt(s.gb)}, distance ${(s.p.d / 1000).toFixed(1)} km` },
          html('span', { class: 'ecs-rank', text: String(i + 1) }),
          html('span', { class: 'ecs-main' }, html('span', { class: 'ecs-name-row' }, html('span', { class: 'ecs-name', text: s.p.name }), html('span', { class: 'ecs-distance', text: `${(s.p.d / 1000).toFixed(1)} km` })), track),
          html('span', { class: 'ecs-score', text: fmt(s.score) })
        )
      );
    });

    dotLayer.replaceChildren();
    top.forEach((s, i) => {
      const x = sx(s.p.d / 1000);
      const y = sy(share(s.p.d));
      const dot = el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 4.5, class: 'ecs-dot' }, dotLayer);
      const tip = el('title', {}, dot);
      tip.textContent = `Result ${i + 1}: ${(s.p.d / 1000).toFixed(1)} km`;
    });

    returnsLabel.textContent = `Free returns (+${returnsWeight.toFixed(2)})`;
    const lead = top[0];
    formulaLive.replaceChildren(
      html('span', { class: 'ecs-f-lead', text: `${lead.p.name} (${(lead.p.d / 1000).toFixed(1)} km)` }),
      document.createTextNode(`  ${fmt(lead.p.sim)} + ${fmt(lead.rb)} + ${fmt(lead.gb)} ≈ `),
      html('strong', { text: fmt(lead.score) })
    );

    status.textContent = `First result: ${lead.p.name}, score ${fmt(lead.score)}, including a proximity bonus of ${fmt(lead.gb)}.`;
  }

  code.configure({
    scale_m: { label: 'Half-bonus distance in meters', min: 1000, max: 15000 },
    decay: {
      label: 'Decay function', linked: true,
      options: { GaussDecayExpression: 'gauss_decay', ExpDecayExpression: 'exp_decay', LinDecayExpression: 'lin_decay' },
    },
    proximity_weight: { label: 'Proximity weight', min: 0, max: GEO_MAX, decimals: 2 },
  }, render);
  refreshProximity = () => render(code.values);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
