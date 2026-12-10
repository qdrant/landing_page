/*
 * boost-tuner island for the e-commerce search tutorial.
 *
 * Two linked views of the same formula query, computed in the browser over the
 * products that pass the stock and 15 km pickup requirements for WANDS query 418:
 *
 *   score = similarity + returns_weight * free_returns + geo_weight * decay(distance)
 *
 * Left: a map of the weight space. Each cell is one pair of weights, colored by one
 * of four measures of the top five: the mean similarity given up, the median pickup
 * distance, the number of free-returns offers, or how many products are new compared
 * with the similarity-only top five. Click or drag to choose a pair, or use the arrow keys.
 * Right: a rank-flow chart for the chosen pair. Each line connects a product's rank
 * by similarity alone to its rank after boosting.
 *
 * The map is a diagnostic for one query, not a tuning recipe. NDCG@5 stays at 1.00
 * for every pair here because 445 of the 812 eligible products are Exact, so it
 * cannot show where to stop; the similarity given up can. NDCG@5 follows the notebook: gain
 * 2^grade - 1, discount log2(rank + 1), normalized by the best top five of the same
 * eligible pool.
 *
 * Real data: names, WANDS labels, and BGE small English v1.5 similarity from
 * static/articles_data/ecommerce-search/wands-418.json. Simulated, as in the
 * tutorial: pickup coordinates, stock, and free returns.
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const NS = 'http://www.w3.org/2000/svg';
const median = (arr) => {
  const s = arr.slice().sort((a, b) => a - b);
  return (s[Math.floor((s.length - 1) / 2)] + s[Math.floor(s.length / 2)]) / 2;
};
const LABELS = ['Irrelevant', 'Partial', 'Exact'];
const MAX_DISTANCE_M = 15000;
const DISTANCE_SCALE_M = 5000;
const RETURNS_MAX = 0.5;
const GEO_MAX = 5;
const N = 24; // cells per axis
const SHOWN = 10;
// key, chip label, map subtitle, scale formatter
const METRICS = [
  ['cost', 'Similarity given up', 'Darker gives up more similarity in the top 5', (v) => v.toFixed(2)],
  ['dist', 'Pickup distance', 'Darker means farther median pickup in the top 5', (v) => `${v.toFixed(1)} km`],
  ['ret', 'Free returns', 'Darker means more free-returns offers in the top 5', (v) => `${v}`],
  ['moved', 'Top 5 changed', 'Darker means more products new to the top 5', (v) => `${v}`],
];
const PRESETS = [
  ['Similarity only', 0, 0],
  ['Tutorial weights', 0.08, 0.15],
  ['Proximity stress test', 0.08, 5],
];
// Cell index i in [0, N) maps to weight max * t^2 with t at the cell center, so small weights get room.
const cellWeight = (i, max) => max * ((i + 0.5) / N) ** 2;
const weightCell = (w, max) => Math.max(0, Math.min(N - 1, Math.floor(Math.sqrt(w / max) * N)));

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

const decay = (m) => Math.exp(Math.log(0.5) * (m / DISTANCE_SCALE_M) ** 2);
const dcg = (grades) => grades.reduce((sum, g, r) => sum + (2 ** g - 1) / Math.log2(r + 2), 0);
const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export async function mount(node) {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
    data = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('boost-tuner:', error);
    return;
  }

  const [lat0, lon0] = data.origin;
  const pool = [];
  for (let i = 0; i < data.id.length; i++) {
    if (data.lat[i] === null || (data.flags[i] & 1) === 0) continue;
    const d = haversine(lat0, lon0, data.lat[i], data.lon[i]);
    if (d > MAX_DISTANCE_M) continue;
    pool.push({ id: data.id[i], name: data.name[i], label: data.label[i], sim: data.sim[i], ret: (data.flags[i] >> 1) & 1, dec: decay(d), d });
  }
  const simOrder = pool.slice().sort((a, b) => b.sim - a.sim);
  simOrder.forEach((p, r) => {
    p.simRank = r + 1;
  });
  const baseTop5 = new Set(simOrder.slice(0, 5).map((p) => p.id));
  const idealDcg = dcg(
    pool
      .map((p) => p.label)
      .sort((a, b) => b - a)
      .slice(0, 5)
  );

  const rank = (wr, wg) => pool.map((p) => ({ p, s: p.sim + wr * p.ret + wg * p.dec })).sort((a, b) => b.s - a.s);
  const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const baseSim = mean(simOrder.slice(0, 5).map((p) => p.sim));
  const measure = (ranked) => {
    const top5 = ranked.slice(0, 5);
    return {
      ndcg: dcg(top5.map((t) => t.p.label)) / idealDcg,
      moved: top5.filter((t) => !baseTop5.has(t.p.id)).length,
      exact: top5.filter((t) => t.p.label === 2).length,
      cost: Math.max(0, baseSim - mean(top5.map((t) => t.p.sim))),
      dist: median(top5.map((t) => t.p.d / 1000)),
      ret: top5.reduce((n, t) => n + t.p.ret, 0),
    };
  };

  // The whole weight map is computed once, 24 x 24 cells.
  const grid = [];
  for (let gy = 0; gy < N; gy++) {
    const row = [];
    for (let gx = 0; gx < N; gx++) row.push(measure(rank(cellWeight(gx, RETURNS_MAX), cellWeight(gy, GEO_MAX))));
    grid.push(row);
  }
  const range = (key) => {
    const all = grid.flat().map((c) => c[key]);
    return [Math.min(...all), Math.max(...all)];
  };
  const ranges = Object.fromEntries(METRICS.map(([key]) => [key, range(key)]));

  const state = { returns: 0.08, geo: 0.15, metric: 'cost' };

  node.classList.add('ect');
  node.replaceChildren();
  const lab = html('div', { class: 'ect-lab' });
  node.append(lab);

  const bar = html('div', { class: 'ect-bar' });
  const metricChips = html('div', { class: 'ect-chips', role: 'group', 'aria-label': 'Color the map by' });
  const metricButtons = METRICS.map(([key, text]) => {
    const b = html('button', { class: 'ect-chip', type: 'button', 'aria-pressed': 'false', text });
    b.addEventListener('click', () => {
      state.metric = key;
      render();
    });
    metricChips.append(b);
    return b;
  });
  const presetChips = html('div', { class: 'ect-chips', role: 'group', 'aria-label': 'Weight presets' });
  const presetButtons = PRESETS.map(([text, r, g]) => {
    const b = html('button', { class: 'ect-chip', type: 'button', 'aria-pressed': 'false', text });
    b.addEventListener('click', () => {
      state.returns = r;
      state.geo = g;
      render();
    });
    presetChips.append(b);
    return b;
  });
  bar.append(html('div', { class: 'ect-grp' }, html('span', { class: 'ect-label', text: 'Color the map by' }), metricChips), html('div', { class: 'ect-grp' }, html('span', { class: 'ect-label', text: 'Jump to' }), presetChips));

  const body = html('div', { class: 'ect-body' });
  const left = html('div', { class: 'ect-pane' });
  const right = html('div', { class: 'ect-pane' });
  const mapTitle = html('span', { class: 'ect-title', text: 'The weight map' });
  const mapSub = html('span', { class: 'ect-sub' });
  left.append(html('div', { class: 'ect-pane-head' }, mapTitle, mapSub));

  const W = 400;
  const H = 400;
  const M = { l: 54, r: 12, t: 12, b: 50 };
  const cw = (W - M.l - M.r) / N;
  const ch = (H - M.t - M.b) / N;
  const px = (gx) => M.l + gx * cw;
  const py = (gy) => H - M.b - (gy + 1) * ch; // geo weight grows upward
  const heat = el('svg', { class: 'ect-svg', viewBox: `0 0 ${W} ${H}`, role: 'application', tabindex: '0', 'aria-label': 'Weight map. Use the arrow keys to change the free-returns weight and the proximity weight.' });
  const cells = [];
  for (let gy = 0; gy < N; gy++) {
    const rowCells = [];
    for (let gx = 0; gx < N; gx++) rowCells.push(el('rect', { class: 'ect-cell', x: px(gx).toFixed(2), y: py(gy).toFixed(2), width: (cw + 0.4).toFixed(2), height: (ch + 0.4).toFixed(2) }, heat));
    cells.push(rowCells);
  }
  const tickR = [0, 0.02, 0.1, 0.25, 0.5];
  const tickG = [0, 0.15, 1, 2.5, 5];
  const xOf = (w) => M.l + Math.sqrt(w / RETURNS_MAX) * (W - M.l - M.r);
  const yOf = (w) => H - M.b - Math.sqrt(w / GEO_MAX) * (H - M.t - M.b);
  tickR.forEach((w, k) => {
    const t = el('text', { x: xOf(w), y: H - M.b + 18, class: 'ect-tick', 'text-anchor': k === 0 ? 'start' : k === tickR.length - 1 ? 'end' : 'middle' }, heat);
    t.textContent = String(w);
  });
  tickG.forEach((w) => {
    const t = el('text', { x: M.l - 8, y: yOf(w) + 4, class: 'ect-tick', 'text-anchor': 'end' }, heat);
    t.textContent = String(w);
  });
  const xl = el('text', { x: (M.l + W - M.r) / 2, y: H - 6, class: 'ect-tick', 'text-anchor': 'middle' }, heat);
  xl.textContent = 'Free-returns weight';
  const yl = el('text', { class: 'ect-tick', 'text-anchor': 'middle', transform: `translate(12 ${(M.t + H - M.b) / 2}) rotate(-90)` }, heat);
  yl.textContent = 'Proximity weight';
  const mark = el('circle', { class: 'ect-mark', r: 8 }, heat);
  const star = el('path', { class: 'ect-star', d: 'M0 -7 L2.1 -2.2 L7 -2.2 L3 1 L4.4 6 L0 3 L-4.4 6 L-3 1 L-7 -2.2 L-2.1 -2.2 Z' }, heat);
  star.setAttribute('transform', `translate(${(px(weightCell(0.08, RETURNS_MAX)) + cw / 2).toFixed(1)} ${(py(weightCell(0.15, GEO_MAX)) + ch / 2).toFixed(1)})`);
  left.append(heat);
  const scale = html('div', { class: 'ect-scale' });
  const scaleLo = html('span', { class: 'ect-scale-end' });
  const scaleHi = html('span', { class: 'ect-scale-end' });
  scale.append(scaleLo, html('i', { class: 'ect-ramp' }), scaleHi, html('span', { class: 'ect-scale-note' }, html('i', { class: 'ect-star-key', text: '★' }), document.createTextNode(' tutorial weights')));
  left.append(scale);

  right.append(html('div', { class: 'ect-pane-head' }, html('span', { class: 'ect-title', text: 'Rank flow' }), html('span', { class: 'ect-sub', text: 'Top 10 by similarity to top 10 after boosting' })));
  // The rank flow is drawn at the width it is shown, so labels keep their size on narrow screens.
  const ROW = 28;
  const FH = 30 + (SHOWN + 1) * ROW + 8;
  let FW = 520;
  let LX = 166;
  let RX = 354;
  const flow = el('svg', { class: 'ect-svg', viewBox: `0 0 ${FW} ${FH}`, role: 'img' });
  right.append(flow);
  const metrics = html('div', { class: 'ect-metrics' });
  const caption = html('p', { class: 'ect-caption' });
  right.append(metrics, caption);

  body.append(left, right);
  const status = html('div', { class: 'ect-sr', role: 'status', 'aria-live': 'polite' });
  lab.append(bar, body, status);

  /* interaction on the map */
  const pick = (event) => {
    const box = heat.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * W;
    const y = ((event.clientY - box.top) / box.height) * H;
    const gx = Math.max(0, Math.min(N - 1, Math.floor((x - M.l) / cw)));
    const gy = Math.max(0, Math.min(N - 1, Math.floor((H - M.b - y) / ch)));
    state.returns = cellWeight(gx, RETURNS_MAX);
    state.geo = cellWeight(gy, GEO_MAX);
    render();
  };
  let dragging = false;
  heat.addEventListener('pointerdown', (event) => {
    dragging = true;
    heat.setPointerCapture(event.pointerId);
    pick(event);
  });
  heat.addEventListener('pointermove', (event) => {
    if (dragging) pick(event);
  });
  heat.addEventListener('pointerup', () => {
    dragging = false;
  });
  heat.addEventListener('keydown', (event) => {
    let gx = weightCell(state.returns, RETURNS_MAX);
    let gy = weightCell(state.geo, GEO_MAX);
    if (event.key === 'ArrowRight') gx += 1;
    else if (event.key === 'ArrowLeft') gx -= 1;
    else if (event.key === 'ArrowUp') gy += 1;
    else if (event.key === 'ArrowDown') gy -= 1;
    else return;
    event.preventDefault();
    state.returns = cellWeight(Math.max(0, Math.min(N - 1, gx)), RETURNS_MAX);
    state.geo = cellWeight(Math.max(0, Math.min(N - 1, gy)), GEO_MAX);
    render();
  });

  function render() {
    const key = state.metric;
    const spec = METRICS.find((m) => m[0] === key);
    const [lo, hi] = ranges[key];
    const span = hi - lo || 1;
    for (let gy = 0; gy < N; gy++)
      for (let gx = 0; gx < N; gx++) {
        const t = (grid[gy][gx][key] - lo) / span;
        cells[gy][gx].style.fill = `color-mix(in srgb, var(--im-violet) ${(8 + t * 87).toFixed(0)}%, var(--im-surface-2))`;
      }
    const gx = weightCell(state.returns, RETURNS_MAX);
    const gy = weightCell(state.geo, GEO_MAX);
    mark.setAttribute('cx', (px(gx) + cw / 2).toFixed(1));
    mark.setAttribute('cy', (py(gy) + ch / 2).toFixed(1));
    scaleLo.textContent = spec[3](lo);
    scaleHi.textContent = spec[3](hi);
    mapSub.textContent = spec[2];
    metricButtons.forEach((b, k) => b.setAttribute('aria-pressed', String(METRICS[k][0] === key)));
    presetButtons.forEach((b, k) => b.setAttribute('aria-pressed', String(weightCell(PRESETS[k][1], RETURNS_MAX) === gx && weightCell(PRESETS[k][2], GEO_MAX) === gy)));

    /* rank flow for the weights of the highlighted cell */
    FW = Math.max(300, Math.round(flow.getBoundingClientRect().width) || 520);
    LX = Math.round(FW * (FW < 480 ? 0.4 : 0.32));
    RX = FW - LX;
    const chars = Math.max(8, Math.floor((LX - 40) / 7.2));
    flow.setAttribute('viewBox', `0 0 ${FW} ${FH}`);
    const wr = state.returns;
    const wg = state.geo;
    const ranked = rank(wr, wg);
    const top = ranked.slice(0, SHOWN);
    const topIds = new Set(top.map((t) => t.p.id));
    const baseTop = simOrder.slice(0, SHOWN);
    flow.replaceChildren();
    const rowY = (r) => 30 + r * ROW + ROW / 2; // r from 0; r = SHOWN is the "below" slot
    const head = (x, anchor, text) => {
      const t = el('text', { x, y: 16, class: 'ect-colhead', 'text-anchor': anchor }, flow);
      t.textContent = text;
    };
    head(LX + 6, 'end', FW < 480 ? 'Similarity' : 'Similarity only');
    head(RX - 6, 'start', FW < 480 ? 'Boosted' : 'After boosting');
    el('line', { x1: 0, x2: FW, y1: rowY(SHOWN) - ROW / 2, y2: rowY(SHOWN) - ROW / 2, class: 'ect-sep' }, flow);
    const below = (x, anchor) => {
      const t = el('text', { x, y: rowY(SHOWN) + 4, class: 'ect-name ect-dim', 'text-anchor': anchor }, flow);
      t.textContent = 'rank 11 or lower';
    };
    below(LX - 14, 'end');
    below(RX + 14, 'start');

    const shown = new Map();
    baseTop.forEach((p, r) => shown.set(p.id, { p, l: r, r: null }));
    top.forEach((t, r) => {
      const e = shown.get(t.p.id) || { p: t.p, l: null, r: null };
      e.r = r;
      shown.set(t.p.id, e);
    });
    const lines = [...shown.values()];
    lines.forEach((e) => {
      const ly = rowY(e.l === null ? SHOWN : e.l);
      const ry = rowY(e.r === null ? SHOWN : e.r);
      const moved = e.l === null || e.r === null || e.l !== e.r;
      const mid = (LX + RX) / 2;
      const path = el('path', { d: `M${LX} ${ly} C${mid} ${ly} ${mid} ${ry} ${RX} ${ry}`, class: `ect-line l${e.p.label}${moved ? '' : ' is-still'}` }, flow);
      const ti = el('title', {}, path);
      ti.textContent = `${e.p.name}: similarity rank ${e.p.simRank}, boosted rank ${e.r === null ? 'below 10' : e.r + 1}`;
    });
    lines.forEach((e) => {
      if (e.l !== null) {
        el('circle', { cx: LX, cy: rowY(e.l), r: 5, class: `ect-end l${e.p.label}` }, flow);
        const t = el('text', { x: LX - 14, y: rowY(e.l) + 4, class: 'ect-name', 'text-anchor': 'end' }, flow);
        t.textContent = `${short(e.p.name, chars)}  ${e.l + 1}`;
      }
      if (e.r !== null) {
        el('circle', { cx: RX, cy: rowY(e.r), r: 5, class: `ect-end l${e.p.label}` }, flow);
        const t = el('text', { x: RX + 14, y: rowY(e.r) + 4, class: 'ect-name', 'text-anchor': 'start' }, flow);
        t.textContent = `${e.r + 1}  ${short(e.p.name, chars)}`;
      }
    });
    // Products that left the top 10 and ones that came from beyond it are drawn into the "rank 11" slot.
    flow.setAttribute('aria-label', `Rank flow for returns weight ${wr.toFixed(2)} and proximity weight ${wg.toFixed(2)}. ${top.filter((t) => t.p.simRank > SHOWN).length} products entered the top 10 from rank 11 or lower.`);

    const m = measure(ranked);
    const entered = top.filter((t) => t.p.simRank > SHOWN).length;
    const metric = (v, k) => html('div', { class: 'ect-metric' }, html('div', { class: 'ect-metric-v', text: v }), html('div', { class: 'ect-metric-k', text: k }));
    metrics.replaceChildren(
      metric(`${wr.toFixed(2)} / ${wg.toFixed(2)}`, 'returns weight / proximity weight'),
      metric(m.ndcg.toFixed(2), 'NDCG@5 against WANDS labels'),
      metric(`${m.dist.toFixed(1)} km`, `median pickup distance in the top 5, with ${m.ret} of 5 offering free returns`)
    );
    caption.textContent =
      wg === 0 && wr === 0
        ? 'With both weights at zero the formula returns the similarity order, so every line is flat.'
        : m.moved === 0
          ? 'These weights reorder the list but keep the same five products at the top.'
          : `${m.moved} of the top 5 are products the similarity-only search ranked lower, and ${entered} of the top 10 came from rank 11 or lower. The top 5 give up ${m.cost.toFixed(2)} of mean similarity for that.`;
    status.textContent = `Returns weight ${wr.toFixed(2)}, proximity weight ${wg.toFixed(2)}. NDCG@5 ${m.ndcg.toFixed(2)}. Similarity given up ${m.cost.toFixed(2)}. ${m.moved} of the top 5 differ from the similarity-only top 5. First result: ${top[0].p.name}.`;
  }

  render();
  let lastW = 0;
  new ResizeObserver(() => {
    const w = Math.round(flow.getBoundingClientRect().width);
    if (w && w !== lastW) {
      lastW = w;
      render();
    }
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
