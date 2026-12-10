/*
 * filter-vs-boost island for the e-commerce search tutorial (Step 2, the geo filter).
 *
 * Shows what a hard pickup radius does to a ranking. Every dot is one in-stock
 * product of the "writing desk" query (WANDS query 418), placed by its distance
 * from the shopper and its similarity, and again on a small map of simulated
 * pickup points. A product beyond the radius disappears no matter how similar it is.
 *
 * Real data: product names, WANDS labels, and BGE small English v1.5 similarity,
 * from static/articles_data/ecommerce-search/wands-418.json. Simulated, as in the
 * tutorial: pickup coordinates and stock. On the map each product keeps its real
 * distance from the shopper and gets a fixed, pseudo-random direction around
 * Amsterdam. The basemap is OpenStreetMap data from amsterdam-basemap.json.
 * (c) OpenStreetMap contributors, ODbL.
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const MAP_URL = '/articles_data/ecommerce-search/amsterdam-basemap.json';
const NS = 'http://www.w3.org/2000/svg';
const VIEW = 21; // half width and height of the map in km
const LABELS = ['Irrelevant', 'Partial', 'Exact'];
const XMAX = 20;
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

function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inside(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export async function mount(node) {
  let data;
  let base;
  try {
    const [r1, r2] = await Promise.all([fetch(DATA_URL), fetch(MAP_URL)]);
    if (!r1.ok || !r2.ok) throw new Error(`Data request failed: ${r1.status}, ${r2.status}`);
    [data, base] = await Promise.all([r1.json(), r2.json()]);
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

  // Simulated map positions. Products that share a pickup hub share a distance, so each
  // distance gets one fixed direction on land and a small jitter around that hub.
  const rings0 = base.water.map((poly) => {
    const r = poly[0];
    const pts = [];
    for (let i = 0; i < r.length; i += 2) pts.push([r[i] / 100, r[i + 1] / 100]);
    return pts;
  });
  const onLand = (x, y) => !rings0.some((ring) => inside(ring, x, y));
  const hubs = new Map();
  for (const p of items) {
    const key = Math.round(p.km * 10);
    if (!hubs.has(key)) {
      const r = rng(key + 17);
      const d = Math.min(key / 10, VIEW - 1.5);
      let hx = 0;
      let hy = 0;
      for (let tries = 0; tries < 120; tries++) {
        const a = r() * 2 * Math.PI;
        hx = Math.cos(a) * d;
        hy = Math.sin(a) * d;
        if (onLand(hx, hy)) break;
      }
      hubs.set(key, [hx, hy]);
    }
    const [hx, hy] = hubs.get(key);
    const j = rng(p.id + 5);
    let x = hx;
    let y = hy;
    for (let tries = 0; tries < 20; tries++) {
      const a = j() * 2 * Math.PI;
      const rad = 0.9 * Math.sqrt(j());
      x = hx + Math.cos(a) * rad;
      y = hy + Math.sin(a) * rad;
      if (onLand(x, y)) break;
    }
    p.x = x;
    p.y = y;
  }

  const state = { radius: 15 };

  node.classList.add('ecf');
  node.replaceChildren();
  const lab = html('div', { class: 'ecf-lab' });
  node.append(lab);

  /* controls */
  const bar = html('div', { class: 'ecf-bar' });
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
  bar.append(radiusCtl.group);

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

  /* right pane: a small map of the same products */
  right.append(html('div', { class: 'ecf-pane-head' }, html('span', { class: 'ecf-title', text: 'On the map' }), html('span', { class: 'ecf-sub', text: 'Simulated pickup points around Amsterdam' })));
  const km2 = (v) => (v / 100).toFixed(2);
  const polyPath = (polys) => polys.map((rs) => rs.map((r) => 'M' + r.map((v, i) => (i % 2 ? ',' : i ? 'L' : '') + km2(v)).join('') + 'Z').join('')).join('');
  const linePath = (lines) => lines.map((r) => 'M' + r.map((v, i) => (i % 2 ? ',' : i ? 'L' : '') + km2(v)).join('')).join('');
  const mapBox = html('div', { class: 'ecf-map' });
  const mapSvg = el('svg', { class: 'ecf-msvg', role: 'img', 'aria-label': 'Map of simulated pickup points around the shopper. Points beyond the radius are grayed out. The top five are ringed.' });
  mapBox.append(mapSvg);
  const mLand = el('rect', { class: 'ecf-land' }, mapSvg);
  const mScale = el('g', {}, mapSvg);
  const mInner = el('g', {}, mScale);
  el('path', { class: 'ecf-urban', 'fill-rule': 'evenodd', d: polyPath(base.urban) }, mInner);
  el('path', { class: 'ecf-park', 'fill-rule': 'evenodd', d: polyPath(base.park) }, mInner);
  el('path', { class: 'ecf-water', 'fill-rule': 'evenodd', d: polyPath(base.water) }, mInner);
  el('path', { class: 'ecf-river', d: linePath(base.river) }, mInner);
  el('path', { class: 'ecf-road ecf-road-2', d: linePath(base.road.secondary) }, mInner);
  el('path', { class: 'ecf-road ecf-road-1', d: linePath(base.road.primary.concat(base.road.trunk)) }, mInner);
  el('path', { class: 'ecf-road ecf-road-0', d: linePath(base.road.motorway) }, mInner);
  const mCredit = el('text', { class: 'ecf-credit', 'text-anchor': 'end' }, mapSvg);
  mCredit.textContent = '\u00a9 OpenStreetMap contributors';
  const mZone = el('circle', { class: 'ecf-zone' }, mapSvg);
  const mDots = items.map((p) => el('circle', { class: 'ecf-mdot', r: 3.4 }, mapSvg));
  const mMiss = el('circle', { class: 'ecf-miss', r: 8 }, mapSvg);
  const mRings = [0, 1, 2, 3, 4].map((k) => {
    const g = el('g', {}, mapSvg);
    el('circle', { class: 'ecf-ring', r: 8 }, g);
    const t = el('text', { class: 'ecf-rank', x: 13, y: 4, 'text-anchor': 'start' }, g);
    t.textContent = String(k + 1);
    return g;
  });
  const mPin = el('g', {}, mapSvg);
  el('circle', { class: 'ecf-pin-ring', r: 8 }, mPin);
  el('circle', { class: 'ecf-pin-dot', r: 3 }, mPin);
  right.append(mapBox);
  let MW = 360;
  const mppk = () => MW / (2 * VIEW);
  const mx = (x) => MW / 2 + x * mppk();
  const my = (y) => MW / 2 - y * mppk();
  function mapLayout() {
    MW = Math.max(240, Math.round(mapSvg.getBoundingClientRect().width) || 360);
    mapSvg.setAttribute('viewBox', `0 0 ${MW} ${MW}`);
    mapSvg.style.height = `${MW}px`;
    mLand.setAttribute('width', MW);
    mLand.setAttribute('height', MW);
    mScale.setAttribute('transform', `translate(${MW / 2} ${MW / 2}) scale(${mppk()} ${-mppk()})`);
    mCredit.setAttribute('x', MW - 6);
    mCredit.setAttribute('y', MW - 6);
    mPin.setAttribute('transform', `translate(${MW / 2} ${MW / 2})`);
  }
  const metrics = html('div', { class: 'ecf-metrics' });
  const topHead = html('div', { class: 'ecf-pane-head' }, html('span', { class: 'ecf-title', text: 'Top 5 now' }));
  const topList = html('ol', { class: 'ecf-top' });
  const caption = html('p', { class: 'ecf-caption' });
  right.append(topHead, topList);
  left.append(caption, metrics);

  body.append(left, right);
  const status = html('div', { class: 'ecf-sr', role: 'status', 'aria-live': 'polite' });
  lab.append(bar, body, status);

  const median = (arr) => {
    const s = arr.slice().sort((a, b) => a - b);
    return s.length ? s[Math.floor(s.length / 2)] : 0;
  };

  function render() {
    layout();
    mapLayout();
    const kept = items.filter((p) => p.km <= state.radius);
    const scoreOf = (p) => p.sim;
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
    yAxisText.textContent = 'Similarity';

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
    const lostWins = Boolean(lost) && top.length === 5 && lost.sim > top[4].p.sim;
    if (lost) {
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

    scatterTitle.textContent = 'Distance is a gate';
    scatterSub.textContent = 'In or out, nothing in between';

    /* map */
    mZone.setAttribute('cx', MW / 2);
    mZone.setAttribute('cy', MW / 2);
    mZone.setAttribute('r', state.radius * mppk());
    items.forEach((p, i) => {
      mDots[i].setAttribute('cx', mx(p.x));
      mDots[i].setAttribute('cy', my(p.y));
      mDots[i].classList.toggle('is-out', p.km > state.radius);
    });
    mRings.forEach((g, k) => {
      const t = top[k];
      g.style.opacity = t ? '1' : '0';
      if (t) g.style.transform = `translate(${mx(t.p.x).toFixed(1)}px, ${my(t.p.y).toFixed(1)}px)`;
    });
    if (lost) {
      mMiss.setAttribute('cx', mx(lost.x));
      mMiss.setAttribute('cy', my(lost.y));
      mMiss.style.opacity = '1';
    } else mMiss.style.opacity = '0';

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
    caption.textContent = lostWins
      ? `The best product beyond the radius has similarity ${lost.sim.toFixed(2)}, higher than the fifth result, and the filter drops it without trace. Widen the radius to bring it back.`
      : 'The filter keeps every product inside the radius at full strength, so a pickup 14 km away ranks the same as one around the corner.';

    radiusCtl.input.value = String(state.radius);
    radiusCtl.value.textContent = radiusCtl.format(state.radius);
    status.textContent = `Radius filter only. Radius ${state.radius.toFixed(1)} kilometers, ${kept.length} eligible products. First result: ${top[0] ? top[0].p.name : 'none'}. ${exact} of the top 5 are Exact matches.`;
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
