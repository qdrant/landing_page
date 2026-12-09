/*
 * hero-map island for the e-commerce search tutorial.
 *
 * A grey map of Amsterdam and its surroundings that shows what the tutorial
 * builds: a geo filter keeps only in-stock offers within 15 km of the shopper,
 * and a proximity decay plus a free-returns bonus order what is left. The
 * reader can drag the shopper pin (or use the arrow keys) and watch the numbered
 * top five change. Hovering or focusing a number opens a preview of its product.
 *
 * Real data: product names, categories, ratings, and the similarity to the query
 * "writing desk" (BGE small English v1.5), from
 * static/articles_data/ecommerce-search/wands-418.json, limited to the 60 most
 * similar in-stock products. Simulated, as in the tutorial: stock, free returns,
 * and, here, the pickup locations, which are placed around Amsterdam
 * deterministically. The basemap is OpenStreetMap data (water, parks, built-up
 * areas, motorways, trunk and primary roads, place names), simplified and bundled
 * as static/articles_data/ecommerce-search/amsterdam-basemap.json from OpenFreeMap
 * vector tiles. (c) OpenStreetMap contributors, ODbL.
 *
 * score = similarity + 0.08 * free_returns + 0.15 * decay(distance), with the
 * Gaussian decay of the tutorial (scale 5 km, midpoint 0.5).
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const MAP_URL = '/articles_data/ecommerce-search/amsterdam-basemap.json';
const NS = 'http://www.w3.org/2000/svg';
const XR = 24; // half width of the map in km
const YR = 21; // half height in km
const RADIUS = 15;
const RETURNS_W = 0.08;
const GEO_W = 0.15;
const SHOWN = 60;
const decay = (km) => Math.exp(Math.log(0.5) * (km / 5) ** 2);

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
    console.error('hero-map:', error);
    return;
  }

  // Water polygons (outer rings, kilometers) keep simulated offers on land.
  const rings = base.water.map((poly) => {
    const r = poly[0];
    const pts = [];
    for (let i = 0; i < r.length; i += 2) pts.push([r[i] / 100, r[i + 1] / 100]);
    return pts;
  });
  const onLand = (x, y) => !rings.some((ring) => inside(ring, x, y));
  const nearestLand = (x, y) => {
    if (onLand(x, y)) return [x, y];
    for (let rad = 0.5; rad < 12; rad += 0.5)
      for (let a = 0; a < 12; a++) {
        const nx = x + Math.cos((a * Math.PI) / 6) * rad;
        const ny = y + Math.sin((a * Math.PI) / 6) * rad;
        if (onLand(nx, ny)) return [nx, ny];
      }
    return [x, y];
  };

  // The most similar in-stock products, placed at simulated pickup points around Amsterdam.
  const pool = [];
  for (let i = 0; i < data.id.length; i++) if ((data.flags[i] & 1) === 1) pool.push({ i, id: data.id[i], name: data.name[i], sim: data.sim[i], ret: (data.flags[i] >> 1) & 1 });
  pool.sort((a, b) => b.sim - a.sim);
  const items = pool.slice(0, SHOWN);
  items.forEach((p, k) => {
    const r = rng(p.id + 7);
    let x = 0;
    let y = 0;
    if (k === 0) {
      // The best match sits far out, so the filter has something to drop.
      [x, y] = nearestLand(-17.5, -6.5);
    } else if (k === 1) {
      [x, y] = nearestLand(6.2, 5.2);
    } else {
      for (let tries = 0; tries < 60; tries++) {
        const a = r() * 2 * Math.PI;
        const d = 24 * r() ** 0.9;
        x = Math.cos(a) * d;
        y = Math.sin(a) * d * 0.86;
        if (Math.abs(x) < XR - 1 && Math.abs(y) < YR - 1 && onLand(x, y)) break;
      }
    }
    p.x = x;
    p.y = y;
    if (k === 1) p.ret = 0;
  });
  const simMin = Math.min(...items.map((p) => p.sim));
  const simMax = Math.max(...items.map((p) => p.sim));
  const scoreMax = simMax + RETURNS_W + GEO_W;

  const state = { sx: 0, sy: 0 };

  node.classList.add('ecg');
  node.replaceChildren();
  const frame = html('div', { class: 'ecg-frame' });
  node.append(frame);

  const mapBox = html('div', { class: 'ecg-map' });
  frame.append(mapBox);

  const svg = el('svg', { class: 'ecg-svg', role: 'application', tabindex: '0', 'aria-label': 'Map of Amsterdam and its surroundings with simulated pickup offers. Drag the shopper pin, or use the arrow keys, to move it.' }, null);
  mapBox.append(svg);
  const defs = el('defs', {}, svg);
  const grad = el('radialGradient', { id: 'ecg-decay' }, defs);
  for (let k = 0; k <= 10; k++) {
    const d = (k / 10) * RADIUS;
    el('stop', { offset: `${k * 10}%`, 'stop-color': 'var(--im-sky)', 'stop-opacity': (decay(d) * 0.42).toFixed(3) }, grad);
  }
  const land = el('rect', { class: 'ecg-land' }, svg);
  const geo = el('g', { class: 'ecg-geo' }, svg);
  const geoScale = el('g', {}, geo);
  const km = (v) => (v / 100).toFixed(2);
  const polyPath = (polys) => polys.map((rs) => rs.map((r) => 'M' + r.map((v, i) => (i % 2 ? ',' : i ? 'L' : '') + km(v)).join('') + 'Z').join('')).join('');
  const linePath = (lines) => lines.map((r) => 'M' + r.map((v, i) => (i % 2 ? ',' : i ? 'L' : '') + km(v)).join('')).join('');
  el('path', { class: 'ecg-urban', 'fill-rule': 'evenodd', d: polyPath(base.urban) }, geoScale);
  el('path', { class: 'ecg-park', 'fill-rule': 'evenodd', d: polyPath(base.park) }, geoScale);
  el('path', { class: 'ecg-water', 'fill-rule': 'evenodd', d: polyPath(base.water) }, geoScale);
  el('path', { class: 'ecg-river', d: linePath(base.river) }, geoScale);
  el('path', { class: 'ecg-road ecg-road-2', d: linePath(base.road.secondary) }, geoScale);
  el('path', { class: 'ecg-road ecg-road-1', d: linePath(base.road.primary.concat(base.road.trunk)) }, geoScale);
  el('path', { class: 'ecg-road ecg-road-0', d: linePath(base.road.motorway) }, geoScale);
  const labelLayer = el('g', {}, geo);
  const credit = el('text', { class: 'ecg-credit', 'text-anchor': 'end' }, svg);
  credit.textContent = '© OpenStreetMap contributors';
  // Place labels: cities first, then towns, skipping any that would overlap one already placed.
  const places = base.places
    .filter((p) => p[1] === 'city' || p[1] === 'town')
    .sort((a, b) => (a[1] === 'city' ? 0 : 1) - (b[1] === 'city' ? 0 : 1) || a[4] - b[4]);
  const zone = el('circle', { class: 'ecg-zone' }, svg);
  const heat = el('circle', { class: 'ecg-heat', fill: 'url(#ecg-decay)' }, svg);
  const dotLayer = el('g', {}, svg);
  const dots = items.map((p) => {
    const c = el('circle', { class: 'ecg-dot' }, dotLayer);
    const t = el('title', {}, c);
    t.textContent = `${p.name}: similarity ${p.sim.toFixed(3)}${p.ret ? ', free returns' : ''}`;
    return c;
  });
  const rankLayer = el('g', {}, svg);
  const ranks = [0, 1, 2, 3, 4].map((k) => {
    const g = el('g', { class: 'ecg-rank' }, rankLayer);
    el('circle', { r: 11 }, g);
    const t = el('text', { 'text-anchor': 'middle', y: 4 }, g);
    t.textContent = String(k + 1);
    return g;
  });
  const pin = el('g', { class: 'ecg-pin' }, svg);
  el('circle', { r: 10, class: 'ecg-pin-ring' }, pin);
  el('circle', { r: 4, class: 'ecg-pin-dot' }, pin);
  const pinText = el('text', { class: 'ecg-you', y: 25, 'text-anchor': 'middle' }, pin);
  pinText.textContent = 'You';
  const legend = html('div', { class: 'ecg-legend' });
  legend.append(
    html('span', { class: 'ecg-key' }, html('i', { class: 'ecg-sw ecg-sw-on' }), document.createTextNode('Eligible offer')),
    html('span', { class: 'ecg-key' }, html('i', { class: 'ecg-sw ecg-sw-ret' }), document.createTextNode('Free returns')),
    html('span', { class: 'ecg-key' }, html('i', { class: 'ecg-sw ecg-sw-off' }), document.createTextNode('Filtered out'))
  );
  mapBox.append(legend);

  let W = 540;
  let H = 463;
  let ppk = W / (2 * XR);
  const px = (x) => W / 2 + x * ppk;
  const py = (y) => H / 2 - y * ppk;

  function layout() {
    W = Math.max(300, Math.round(svg.getBoundingClientRect().width) || 540);
    H = Math.round((W * YR) / XR);
    ppk = W / (2 * XR);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = `${H}px`;
    land.setAttribute('width', W);
    land.setAttribute('height', H);
    geoScale.setAttribute('transform', `translate(${W / 2} ${H / 2}) scale(${ppk} ${-ppk})`);
    credit.setAttribute('x', W - 8);
    credit.setAttribute('y', H - 8);
    labelLayer.replaceChildren();
    const boxes = [];
    for (const [name, , x, y] of places) {
      const cx = px(x);
      const cy = py(y) - (name === 'Amsterdam' ? 24 : 0);
      const w = name.length * 6.8 + 10;
      const box = [cx - w / 2, cy - 12, cx + w / 2, cy + 6];
      if (box[0] < 4 || box[2] > W - 4 || box[1] < 4 || box[3] > H - 4) continue;
      if (boxes.some((o) => box[0] < o[2] && box[2] > o[0] && box[1] < o[3] && box[3] > o[1])) continue;
      boxes.push(box);
      const t = el('text', { class: 'ecg-place', x: cx, y: cy, 'text-anchor': 'middle' }, labelLayer);
      t.textContent = name;
    }
    zone.setAttribute('r', RADIUS * ppk);
    heat.setAttribute('r', RADIUS * ppk);
  }

  function render() {
    layout();
    const { sx, sy } = state;
    const filtered = true;
    const boosted = true;
    const rows = items.map((p, i) => {
      const d = Math.hypot(p.x - sx, p.y - sy);
      const ok = !filtered || d <= RADIUS;
      const bonus = boosted ? RETURNS_W * p.ret + GEO_W * decay(d) : 0;
      return { p, i, d, ok, bonus, score: p.sim + bonus };
    });
    const top = rows.filter((r) => r.ok).sort((a, b) => b.score - a.score).slice(0, 5);
    const topIdx = new Map(top.map((r, k) => [r.i, k]));

    zone.style.opacity = filtered ? '1' : '0';
    heat.style.opacity = boosted ? '1' : '0';
    for (const r of [zone, heat]) {
      r.setAttribute('cx', px(sx));
      r.setAttribute('cy', py(sy));
    }
    pin.setAttribute('transform', `translate(${px(sx).toFixed(1)} ${py(sy).toFixed(1)})`);

    rows.forEach((r) => {
      const size = 3 + 8 * Math.max(0, (r.score - simMin) / (scoreMax - simMin));
      const c = dots[r.i];
      c.style.transform = `translate(${px(r.p.x).toFixed(1)}px, ${py(r.p.y).toFixed(1)}px)`;
      c.setAttribute('r', size.toFixed(1));
      c.style.r = `${size.toFixed(1)}px`;
      c.classList.toggle('is-off', !r.ok);
      c.classList.toggle('is-ret', r.ok && r.p.ret === 1 && boosted);
    });
    ranks.forEach((g, k) => {
      const r = top[k];
      g.style.opacity = r ? '1' : '0';
      if (r) g.style.transform = `translate(${px(r.p.x).toFixed(1)}px, ${(py(r.p.y) - 0).toFixed(1)}px)`;
    });

    lastTop = top;
    ranks.forEach((g, k) => {
      const r = top[k];
      g.setAttribute('aria-label', r ? `Number ${k + 1}: ${r.p.name}, ${r.d.toFixed(1)} kilometers away. Show product preview.` : '');
      g.setAttribute('tabindex', r ? '0' : '-1');
    });
    if (shown >= 0) showCard(shown);
    const kept = rows.filter((r) => r.ok).length;
    status.textContent = `${kept} of ${items.length} offers eligible. Top five: ${top.map((r) => `${r.p.name}, ${r.d.toFixed(1)} kilometers`).join('; ') || 'none'}.`;
  }

  const status = html('div', { class: 'ecg-sr', role: 'status', 'aria-live': 'polite' });
  frame.append(status);

  /* interaction: drag the pin or use the arrow keys */
  const place = (event) => {
    const box = svg.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * W;
    const y = ((event.clientY - box.top) / box.height) * H;
    state.sx = Math.max(-XR + 2, Math.min(XR - 2, (x - W / 2) / ppk));
    state.sy = Math.max(-YR + 2, Math.min(YR - 2, (H / 2 - y) / ppk));
    render();
  };
  let dragging = false;
  svg.addEventListener('pointerdown', (event) => {
    dragging = true;
    svg.setPointerCapture(event.pointerId);
    place(event);
  });
  svg.addEventListener('pointermove', (event) => {
    if (dragging) place(event);
  });
  svg.addEventListener('pointerup', () => {
    dragging = false;
  });
  svg.addEventListener('keydown', (event) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (!k) return;
    event.preventDefault();
    state.sx = Math.max(-XR + 2, Math.min(XR - 2, state.sx + k[0]));
    state.sy = Math.max(-YR + 2, Math.min(YR - 2, state.sy + k[1]));
    render();
  });

  /* product preview: hover or focus a number on the map */
  let lastTop = [];
  let shown = -1;
  const card = html('div', { class: 'ecg-card', role: 'tooltip', hidden: '' });
  mapBox.append(card);
  const lastTwo = (path) => path.split(' / ').slice(-2).join(' / ');
  function showCard(k) {
    const r = lastTop[k];
    if (!r) return hideCard();
    shown = k;
    const i = r.p.i;
    const rating = data.rating[i] === null ? 'No rating' : `${data.rating[i].toFixed(1)} stars, ${data.ratings[i]} ratings`;
    const category = data.cats[data.cat[i]] ? lastTwo(data.cats[data.cat[i]]) : data.cls[i] || '';
    card.replaceChildren(
      html('div', { class: 'ecg-card-title', text: `${k + 1}. ${r.p.name}` }),
      html('div', { class: 'ecg-card-meta', text: category }),
      html('div', { class: 'ecg-card-meta', text: rating }),
      html(
        'div',
        { class: 'ecg-card-row' },
        html('span', { text: `Similarity ${r.p.sim.toFixed(2)}` }),
        html('span', { text: `${r.d.toFixed(1)} km away` }),
        html('span', { text: `Bonus +${r.bonus.toFixed(2)}` })
      ),
      html('div', { class: 'ecg-card-meta', text: `${r.p.ret ? 'Free returns' : 'No free returns'}. Pickup and returns are simulated.` })
    );
    card.hidden = false;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    const bx = px(r.p.x);
    const by = py(r.p.y);
    const left = Math.max(6, Math.min(W - cw - 6, bx - cw / 2));
    let top = by - ch - 18;
    if (top < 6) top = Math.min(H - ch - 6, by + 18);
    card.style.left = `${left}px`;
    card.style.top = `${top}px`;
  }
  function hideCard() {
    shown = -1;
    card.hidden = true;
  }
  ranks.forEach((g, k) => {
    g.setAttribute('role', 'button');
    g.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') showCard(k);
    });
    g.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse') hideCard();
    });
    g.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
      if (event.pointerType !== 'mouse') {
        if (shown === k) hideCard();
        else showCard(k);
      }
    });
    g.addEventListener('focus', () => showCard(k));
    g.addEventListener('blur', hideCard);
    g.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') hideCard();
    });
  });
  svg.addEventListener('pointerdown', () => {
    if (shown >= 0) hideCard();
  });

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
