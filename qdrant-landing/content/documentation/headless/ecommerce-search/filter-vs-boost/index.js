/*
 * filter-vs-boost island for the e-commerce search tutorial.
 *
 * Shows what a hard pickup radius does to a ranking and what a decay boost does
 * instead. Every dot is one in-stock product of the "writing desk" query
 * (WANDS query 418), placed by its distance from the shopper and its similarity.
 * With only the radius filter, a product beyond the radius disappears no matter
 * how similar it is. With the decay boost, distance moves the product's score
 * gradually (score = similarity + weight * decay(distance)).
 *
 * Real data: product names, WANDS labels, and BGE small English v1.5 similarity,
 * from static/articles_data/ecommerce-search/wands-418.json. Simulated, as in the
 * tutorial: pickup coordinates and stock.
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const NS = 'http://www.w3.org/2000/svg';
const LABELS = ['Irrelevant', 'Partial', 'Exact'];
const XMAX = 20;
const MODES = [
  ['filter', 'Radius filter only'],
  ['boost', 'Radius filter and decay boost'],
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
  return (6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export async function mount(node) {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
    data = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('filter-vs-boost:', error);
    return;
  }

  const [lat0, lon0] = data.origin;
  const items = [];
  for (let i = 0; i < data.id.length; i++) {
    if (data.lat[i] === null || (data.flags[i] & 1) === 0) continue;
    items.push({ id: data.id[i], name: data.name[i], label: data.label[i], sim: data.sim[i], km: haversine(lat0, lon0, data.lat[i], data.lon[i]) });
  }
  const simMin = Math.min(...items.map((p) => p.sim));
  const simMax = Math.max(...items.map((p) => p.sim));

  const state = { mode: 'filter', radius: 15, weight: 0.15, scale: 5 };
  const decay = (km) => Math.exp(Math.log(0.5) * (km / state.scale) ** 2);

  node.classList.add('ecf');
  node.replaceChildren();
  const lab = html('div', { class: 'ecf-lab' });
  node.append(lab);

  /* controls */
  const bar = html('div', { class: 'ecf-bar' });
  const chips = html('div', { class: 'ecf-chips', role: 'group', 'aria-label': 'Ranking mode' });
  const chipButtons = MODES.map(([key, text]) => {
    const b = html('button', { class: 'ecf-chip', type: 'button', 'aria-pressed': 'false', text });
    b.addEventListener('click', () => {
      state.mode = key;
      render();
    });
    chips.append(b);
    return b;
  });
  const mkSlider = (label, key, min, max, step, ariaLabel, format) => {
    const input = html('input', { type: 'range', min: String(min), max: String(max), step: String(step), 'aria-label': ariaLabel });
    const value = html('span', { class: 'ecf-val' });
    input.addEventListener('input', () => {
      state[key] = Number(input.value);
      render();
    });
    const group = html('div', { class: 'ecf-slider' }, html('div', { class: 'ecf-label-row' }, html('span', { class: 'ecf-label', text: label }), value), input);
    return { group, input, value, key, format };
  };
  const radiusCtl = mkSlider('Radius filter', 'radius', 2, 20, 0.5, 'Pickup radius in kilometers', (v) => `${v.toFixed(1)} km`);
  const weightCtl = mkSlider('Proximity weight', 'weight', 0, 1, 0.01, 'Proximity bonus weight', (v) => v.toFixed(2));
  const scaleCtl = mkSlider('Decay scale', 'scale', 1, 10, 0.5, 'Decay scale in kilometers', (v) => `${v.toFixed(1)} km`);
  bar.append(chips, radiusCtl.group, weightCtl.group, scaleCtl.group);

  /* panes */
  const body = html('div', { class: 'ecf-body' });
  const left = html('div', { class: 'ecf-pane' });
  const right = html('div', { class: 'ecf-pane' });
  const scatterTitle = html('span', { class: 'ecf-title' });
  const scatterSub = html('span', { class: 'ecf-sub' });
  left.append(html('div', { class: 'ecf-pane-head' }, scatterTitle, scatterSub));

  // The scatter is drawn at the width it is shown, so labels keep their size on narrow screens.
  let W = 640;
  let H = 400;
  const M = { l: 52, r: 14, t: 14, b: 44 };
  const sx = (km) => M.l + (km / XMAX) * (W - M.l - M.r);
  const svg = el('svg', { class: 'ecf-svg', viewBox: '0 0 640 400', role: 'img', 'aria-label': 'Scatter of in-stock products by pickup distance and similarity. Products beyond the radius filter are grayed out. The top five are ringed.' });
  const gridLayer = el('g', {}, svg);
  const outside = el('rect', { class: 'ecf-excluded', y: M.t, height: H - M.t - M.b }, svg);
  const dotLayer = el('g', {}, svg);
  const topLayer = el('g', {}, svg);
  const cliff = el('line', { class: 'ecf-cliff', y1: M.t, y2: H - M.b }, svg);
  const cliffText = el('text', { class: 'ecf-note ecf-note-red', y: M.t + 16 }, svg);
  const missText = el('text', { class: 'ecf-note', 'text-anchor': 'end' }, svg);
  const missRing = el('circle', { class: 'ecf-miss', r: 8 }, svg);
  const xAxisText = el('text', { x: (M.l + W - M.r) / 2, y: H - 6, class: 'ecf-tick', 'text-anchor': 'middle' }, svg);
  xAxisText.textContent = 'Distance from shopper (km)';
  const yAxisText = el('text', { class: 'ecf-tick', 'text-anchor': 'middle' }, svg);
  function layout() {
    const w = Math.round(svg.getBoundingClientRect().width) || 640;
    W = Math.max(300, w);
    H = Math.round(Math.max(280, Math.min(420, W * 0.64)));
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    outside.setAttribute('height', H - M.t - M.b);
    cliff.setAttribute('y2', H - M.b);
    xAxisText.setAttribute('x', (M.l + W - M.r) / 2);
    xAxisText.setAttribute('y', H - 6);
    yAxisText.setAttribute('transform', `translate(14 ${(M.t + H - M.b) / 2}) rotate(-90)`);
  }
  left.append(svg);
  const legend = html('div', { class: 'ecf-legend' });
  [
    ['l2', 'Exact'],
    ['l1', 'Partial'],
    ['l0', 'Irrelevant'],
  ].forEach(([cls, text]) => legend.append(html('span', { class: 'ecf-key' }, html('i', { class: `ecf-swatch ${cls}` }), document.createTextNode(text))));
  legend.append(html('span', { class: 'ecf-key' }, html('i', { class: 'ecf-swatch ring' }), document.createTextNode('Top 5')));
  left.append(legend);

  const dots = items.map((p) => {
    const c = el('circle', { class: `ecf-dot l${p.label}`, r: 3.4 }, dotLayer);
    const t = el('title', {}, c);
    t.textContent = `${p.name}: ${LABELS[p.label]}, similarity ${p.sim.toFixed(3)}, ${p.km.toFixed(1)} km`;
    return c;
  });
  const rings = [0, 1, 2, 3, 4].map((k) => {
    const g = el('g', {}, topLayer);
    el('circle', { class: 'ecf-ring', r: 8 }, g);
    const t = el('text', { class: 'ecf-rank', x: 13, y: 4, 'text-anchor': 'start' }, g);
    t.textContent = String(k + 1);
    return g;
  });

  /* right pane: value of distance */
  right.append(html('div', { class: 'ecf-pane-head' }, html('span', { class: 'ecf-title', text: 'What distance is worth' }), html('span', { class: 'ecf-sub', text: 'Bonus factor from 0 to 1' })));
  const W2 = 320;
  const H2 = 190;
  const M2 = { l: 40, r: 12, t: 14, b: 40 };
  const sx2 = (km) => M2.l + (km / XMAX) * (W2 - M2.l - M2.r);
  const sy2 = (v) => M2.t + (1 - v) * (H2 - M2.t - M2.b);
  const curveSvg = el('svg', { class: 'ecf-svg ecf-svg-small', viewBox: `0 0 ${W2} ${H2}`, role: 'img', 'aria-label': 'A radius filter gives a factor of one up to the radius and zero beyond it. The decay gives a factor that falls smoothly with distance.' });
  for (const v of [0, 0.5, 1]) {
    el('line', { x1: M2.l, x2: W2 - M2.r, y1: sy2(v), y2: sy2(v), class: 'ecf-grid' }, curveSvg);
    const t = el('text', { x: M2.l - 8, y: sy2(v) + 4, class: 'ecf-tick', 'text-anchor': 'end' }, curveSvg);
    t.textContent = String(v);
  }
  for (const km of [0, 5, 10, 15, 20]) {
    const t = el('text', { x: sx2(km), y: H2 - M2.b + 18, class: 'ecf-tick', 'text-anchor': 'middle' }, curveSvg);
    t.textContent = String(km);
  }
  const xl2 = el('text', { x: (M2.l + W2 - M2.r) / 2, y: H2 - 4, class: 'ecf-tick', 'text-anchor': 'middle' }, curveSvg);
  xl2.textContent = 'Distance (km)';
  const stepPath = el('path', { class: 'ecf-step' }, curveSvg);
  const curvePath = el('path', { class: 'ecf-curve' }, curveSvg);
  const stepLabel = el('text', { class: 'ecf-note ecf-note-red' }, curveSvg);
  const curveLabel = el('text', { class: 'ecf-note ecf-note-sky' }, curveSvg);
  right.append(curveSvg);
  const metrics = html('div', { class: 'ecf-metrics' });
  const topHead = html('div', { class: 'ecf-pane-head' }, html('span', { class: 'ecf-title', text: 'Top 5 now' }));
  const topList = html('ol', { class: 'ecf-top' });
  const caption = html('p', { class: 'ecf-caption' });
  right.append(metrics, topHead, topList);
  left.append(caption);

  body.append(left, right);
  const status = html('div', { class: 'ecf-sr', role: 'status', 'aria-live': 'polite' });
  lab.append(bar, body, status);

  const median = (arr) => {
    const s = arr.slice().sort((a, b) => a - b);
    return s.length ? s[Math.floor(s.length / 2)] : 0;
  };

  function render() {
    layout();
    const boost = state.mode === 'boost';
    const kept = items.filter((p) => p.km <= state.radius);
    const scoreOf = (p) => p.sim + (boost ? state.weight * decay(p.km) : 0);
    const ranked = kept.map((p) => ({ p, s: scoreOf(p) })).sort((a, b) => b.s - a.s);
    const top = ranked.slice(0, 5);
    const maxScore = Math.max(...items.map((p) => scoreOf(p)));
    const yMin = Math.floor((simMin - 0.02) * 10) / 10;
    const yMax = Math.max(1, Math.ceil((maxScore + 0.02) * 10) / 10);
    const sy = (v) => M.t + (1 - (v - yMin) / (yMax - yMin)) * (H - M.t - M.b);

    gridLayer.replaceChildren();
    const step = yMax - yMin > 0.9 ? 0.2 : 0.1;
    for (let v = Math.ceil(yMin / step) * step; v <= yMax + 1e-9; v += step) {
      el('line', { x1: M.l, x2: W - M.r, y1: sy(v), y2: sy(v), class: 'ecf-grid' }, gridLayer);
      const t = el('text', { x: M.l - 8, y: sy(v) + 4, class: 'ecf-tick', 'text-anchor': 'end' }, gridLayer);
      t.textContent = v.toFixed(1);
    }
    for (const km of [0, 5, 10, 15, 20]) {
      const t = el('text', { x: sx(km), y: H - M.b + 20, class: 'ecf-tick', 'text-anchor': 'middle' }, gridLayer);
      t.textContent = String(km);
    }
    yAxisText.textContent = boost ? 'Final score' : 'Similarity';

    outside.setAttribute('x', sx(state.radius));
    outside.setAttribute('width', Math.max(0, sx(XMAX) - sx(state.radius)));
    cliff.setAttribute('x1', sx(state.radius));
    cliff.setAttribute('x2', sx(state.radius));
    const flip = state.radius > 14;
    cliffText.setAttribute('x', sx(state.radius) + (flip ? -8 : 8));
    cliffText.setAttribute('text-anchor', flip ? 'end' : 'start');
    cliffText.textContent = `Radius ${state.radius.toFixed(1)} km`;

    items.forEach((p, i) => {
      const inside = p.km <= state.radius;
      dots[i].style.transform = `translate(${sx(p.km).toFixed(1)}px, ${sy(scoreOf(p)).toFixed(1)}px)`;
      dots[i].classList.toggle('is-out', !inside);
    });
    rings.forEach((g, k) => {
      const t = top[k];
      g.style.opacity = t ? '1' : '0';
      if (t) g.style.transform = `translate(${sx(t.p.km).toFixed(1)}px, ${sy(t.s).toFixed(1)}px)`;
    });

    // The best match the radius throws away.
    const lost = items.filter((p) => p.km > state.radius).sort((a, b) => b.sim - a.sim)[0];
    const lostWins = lost && top.length === 5 && lost.sim > top[4].p.sim;
    if (lost && !boost) {
      missRing.setAttribute('cx', sx(lost.km));
      missRing.setAttribute('cy', sy(lost.sim));
      missRing.style.opacity = '1';
      const room = W - M.r - sx(lost.km) - 14;
      const options = [`Dropped: similarity ${lost.sim.toFixed(2)}, ${lost.km.toFixed(1)} km`, `Dropped: ${lost.sim.toFixed(2)}, ${lost.km.toFixed(1)} km`, `Dropped: ${lost.sim.toFixed(2)}`];
      const fit = options.find((t) => room >= t.length * 7.2);
      const label = fit || options[2];
      const after = Boolean(fit);
      missText.setAttribute('x', sx(lost.km) + (after ? 14 : -14));
      missText.setAttribute('text-anchor', after ? 'start' : 'end');
      missText.setAttribute('y', sy(lost.sim) + 4);
      missText.textContent = label;
      missText.style.opacity = '1';
    } else {
      missRing.style.opacity = '0';
      missText.style.opacity = '0';
    }

    scatterTitle.textContent = boost ? 'Distance moves the score' : 'Distance is a gate';
    scatterSub.textContent = boost ? 'Closer products rise, farther ones sink' : 'In or out, nothing in between';

    /* factor curves */
    let sp = `M${sx2(0)} ${sy2(1)}L${sx2(state.radius)} ${sy2(1)}L${sx2(state.radius)} ${sy2(0)}L${sx2(XMAX)} ${sy2(0)}`;
    stepPath.setAttribute('d', sp);
    let cp = '';
    for (let k = 0; k <= 160; k++) {
      const km = (k / 160) * XMAX;
      cp += `${k ? 'L' : 'M'}${sx2(km).toFixed(1)} ${sy2(decay(km)).toFixed(1)}`;
    }
    curvePath.setAttribute('d', cp);
    curvePath.style.opacity = boost ? '1' : '0.25';
    stepLabel.setAttribute('x', sx2(state.radius) + (state.radius > 12 ? -8 : 8));
    stepLabel.setAttribute('text-anchor', state.radius > 12 ? 'end' : 'start');
    stepLabel.setAttribute('y', sy2(0.78));
    stepLabel.textContent = 'Filter: 1 or 0';
    curveLabel.setAttribute('x', sx2(Math.min(XMAX, state.scale + 1.5)));
    curveLabel.setAttribute('y', sy2(0.4));
    curveLabel.textContent = 'Decay: gradual';
    curveLabel.style.opacity = boost ? '1' : '0.4';

    /* readouts */
    const exact = top.filter((t) => t.p.label === 2).length;
    const metric = (v, k) => html('div', { class: 'ecf-metric' }, html('div', { class: 'ecf-metric-v', text: v }), html('div', { class: 'ecf-metric-k', text: k }));
    metrics.replaceChildren(
      metric(`${kept.length}`, `of ${items.length} in-stock products stay eligible`),
      metric(`${median(top.map((t) => t.p.km)).toFixed(1)} km`, 'median pickup distance in the top 5'),
      metric(`${exact} of 5`, 'Exact matches in the top 5')
    );
    topList.replaceChildren();
    top.forEach((t, k) =>
      topList.append(
        html('li', { class: 'ecf-top-row' }, html('span', { class: 'ecf-rank-n', text: String(k + 1) }), html('span', { class: 'ecf-top-name', text: t.p.name }), html('span', { class: `ecf-badge l${t.p.label}`, text: LABELS[t.p.label] }), html('span', { class: 'ecf-top-km', text: `${t.p.km.toFixed(1)} km` }))
      )
    );
    caption.textContent = boost
      ? `Inside the radius, nothing is removed. The weight ${state.weight.toFixed(2)} and scale ${state.scale.toFixed(1)} km set how fast a product loses its bonus with distance.`
      : lostWins
        ? `The best product beyond the radius has similarity ${lost.sim.toFixed(2)}, higher than the fifth result, and the filter drops it without trace. Widen the radius to bring it back.`
        : 'The filter keeps every product inside the radius at full strength, so a pickup 14 km away ranks the same as one around the corner.';

    chipButtons.forEach((b, k) => b.setAttribute('aria-pressed', String(MODES[k][0] === state.mode)));
    weightCtl.group.style.display = boost ? '' : 'none';
    scaleCtl.group.style.display = boost ? '' : 'none';
    for (const c of [radiusCtl, weightCtl, scaleCtl]) {
      c.input.value = String(state[c.key]);
      c.value.textContent = c.format(state[c.key]);
    }
    status.textContent = `${boost ? 'Filter and boost' : 'Radius filter only'}. Radius ${state.radius.toFixed(1)} kilometers, ${kept.length} eligible products. First result: ${top[0] ? top[0].p.name : 'none'}. ${exact} of the top 5 are Exact matches.`;
  }

  render();
  let lastW = 0;
  new ResizeObserver(() => {
    const w = Math.round(svg.getBoundingClientRect().width);
    if (w && w !== lastW) {
      lastW = w;
      render();
    }
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
