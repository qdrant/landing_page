/*
 * map-and-meaning island for the e-commerce search tutorial.
 *
 * The same 1,123 WANDS products judged for the query "writing desk" are shown
 * twice. On the map, each product has a simulated pickup location. By meaning,
 * each product sits at a distance from the query that grows as its cosine
 * similarity falls. The reader moves the shopper's circle and changes its radius
 * and the stock requirement to see that a hard requirement shrinks the pool in
 * one space while ranking happens in the other.
 *
 * Real data: product names, the WANDS labels (Exact, Partial, Irrelevant), and
 * the cosine similarity to the query from BGE small English v1.5. Simulated, as
 * in the tutorial: pickup coordinates, stock, and free returns. The angle of a
 * product in the meaning view comes from the first two principal components of
 * its embedding, so the angle only keeps similar products together; the distance
 * from the center is the real similarity. The data file is exported from the
 * companion notebook run (static/articles_data/ecommerce-search/wands-418.json).
 *
 * Styles read the --im-* tokens of the immersive layout, so this island belongs
 * inside that layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const NS = 'http://www.w3.org/2000/svg';
const PLACES = [
  ['City center', 52.2297, 21.0122],
  ['North', 52.312, 21.043],
  ['West', 52.227, 20.909],
];
const LABELS = ['Irrelevant', 'Partial', 'Exact'];
const LABEL_VAR = ['--im-red', '--im-orange', '--im-teal'];
// Map view in km around the default origin (x east, y north).
const VIEW = { x0: -12, x1: 12, y0: -18, y1: 24 };
const KY = 111.32;
const SIM_MIN = 0.5;
const SIM_MAX = 1.0;
const R_MAX = 46;
const TOP = 10;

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

function haversine(lat1, lon1, lat2, lon2) {
  const a1 = (lat1 * Math.PI) / 180;
  const a2 = (lat2 * Math.PI) / 180;
  const dl = a2 - a1;
  const dn = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dl / 2) ** 2 + Math.cos(a1) * Math.cos(a2) * Math.sin(dn / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function mount(node) {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
    data = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('map-and-meaning:', error);
    return;
  }

  const n = data.id.length;
  const [lat0, lon0] = data.origin;
  const kx = KY * Math.cos((lat0 * Math.PI) / 180);
  // Position of every product in km east/north of the default origin.
  const px = new Float32Array(n);
  const py = new Float32Array(n);
  const hasLocation = new Uint8Array(n);
  let missing = 0;
  for (let i = 0; i < n; i++) {
    if (data.lat[i] === null) {
      missing++;
      continue;
    }
    hasLocation[i] = 1;
    px[i] = (data.lon[i] - lon0) * kx;
    py[i] = (data.lat[i] - lat0) * KY;
  }
  const bySim = Array.from({ length: n }, (_, i) => i).sort((a, b) => data.sim[b] - data.sim[a]);
  const topAll = new Set(bySim.slice(0, TOP));
  const inStock = (i) => (data.flags[i] & 1) === 1;

  const state = { x: 0, y: 0, radius: 15, stockOnly: true };

  /* ---- DOM ---------------------------------------------------------------- */
  node.classList.add('ecm');
  node.replaceChildren();
  const lab = html('div', { class: 'ecm-lab' });
  node.append(lab);

  // Controls
  const bar = html('div', { class: 'ecm-bar' });
  const placeGroup = html('div', { class: 'ecm-grp' }, html('span', { class: 'ecm-label', text: 'Shopper' }));
  const placeChips = html('div', { class: 'ecm-chips', role: 'group', 'aria-label': 'Shopper location' });
  const placeButtons = PLACES.map(([name, lat, lon]) => {
    const b = html('button', { class: 'ecm-chip', type: 'button', 'aria-pressed': 'false', text: name });
    b.addEventListener('click', () => {
      state.x = (lon - lon0) * kx;
      state.y = (lat - lat0) * KY;
      render();
    });
    placeChips.append(b);
    return b;
  });
  placeGroup.append(placeChips);

  const radiusGroup = html('div', { class: 'ecm-grp ecm-grow' }, html('span', { class: 'ecm-label', text: 'Pickup radius' }));
  const slider = html('input', { type: 'range', min: '2', max: '30', step: '1', value: String(state.radius), 'aria-label': 'Pickup radius in kilometers' });
  const radiusValue = html('span', { class: 'ecm-radius-val' });
  slider.addEventListener('input', () => {
    state.radius = Number(slider.value);
    render();
  });
  radiusGroup.append(slider, radiusValue);

  const stockGroup = html('div', { class: 'ecm-grp' });
  const stockChip = html('button', { class: 'ecm-chip ecm-chip--solo', type: 'button', 'aria-pressed': 'true', text: 'Require in stock' });
  stockChip.addEventListener('click', () => {
    state.stockOnly = !state.stockOnly;
    render();
  });
  stockGroup.append(html('div', { class: 'ecm-chips' }, stockChip));
  bar.append(placeGroup, radiusGroup, stockGroup);

  // Panes
  const panes = html('div', { class: 'ecm-panes' });
  const mapPane = html('div', { class: 'ecm-pane' });
  const meaningPane = html('div', { class: 'ecm-pane' });
  mapPane.append(
    html('div', { class: 'ecm-pane-head' }, html('span', { class: 'ecm-title', text: 'On the map' }), html('span', { class: 'ecm-sub', text: 'Drag the circle. Numbers count eligible products.' }))
  );
  meaningPane.append(
    html('div', { class: 'ecm-pane-head' }, html('span', { class: 'ecm-title', text: 'By meaning' }), html('span', { class: 'ecm-sub', text: 'Closer to the center is a better match' }))
  );

  const mapSvg = el('svg', { class: 'ecm-svg ecm-svg--map', viewBox: `${VIEW.x0} ${-VIEW.y1} ${VIEW.x1 - VIEW.x0} ${VIEW.y1 - VIEW.y0}`, role: 'group', tabindex: '0', 'aria-label': 'Map of pickup offers. Use the arrow keys to move the shopper.' });
  const meaningSvg = el('svg', { class: 'ecm-svg ecm-svg--meaning', viewBox: '0 0 100 100', role: 'img', 'aria-label': 'Products placed by similarity to the query' });
  mapPane.append(mapSvg);
  meaningPane.append(meaningSvg);
  panes.append(mapPane, meaningPane);

  // Readout
  const stats = html('div', { class: 'ecm-stats' });
  const statEligible = html('div', { class: 'ecm-stat' });
  const statTop = html('div', { class: 'ecm-stat' });
  const statMissing = html('div', { class: 'ecm-stat' });
  stats.append(statEligible, statTop, statMissing);

  const listWrap = html('div', { class: 'ecm-list-wrap' });
  const listHead = html('div', { class: 'ecm-list-head' }, html('span', { class: 'ecm-title', text: 'Best eligible matches' }), html('span', { class: 'ecm-sub', text: 'Ranked by similarity alone' }));
  const list = html('ol', { class: 'ecm-list' });
  listWrap.append(listHead, list);

  const legend = html('div', { class: 'ecm-legend', 'aria-label': 'Legend' });
  LABELS.slice().reverse().forEach((label) => {
    const idx = LABELS.indexOf(label);
    legend.append(html('span', { class: 'ecm-key' }, html('i', { class: 'ecm-dot', style: `background:var(${LABEL_VAR[idx]})` }), document.createTextNode(`${label} (WANDS label)`)));
  });
  legend.append(html('span', { class: 'ecm-key' }, html('i', { class: 'ecm-dot ecm-dot--off' }), document.createTextNode('Not eligible')));
  legend.append(html('span', { class: 'ecm-key' }, html('i', { class: 'ecm-ring' }), document.createTextNode(`Top ${TOP} matches overall`)));

  const status = html('div', { class: 'ecm-sr', role: 'status', 'aria-live': 'polite' });
  lab.append(bar, panes, legend, html('div', { class: 'ecm-foot' }, stats, listWrap), status);

  /* ---- static SVG layers --------------------------------------------------- */
  // Map: the simulated pickup points, then the circle and pin on top. The
  // tutorial simulates a handful of fixed pickup points and assigns every product
  // to one, so each point holds many products. Its size and count show how many
  // of them are eligible.
  const hubs = new Map();
  for (let i = 0; i < n; i++) {
    if (!hasLocation[i]) continue;
    const key = `${data.lat[i]},${data.lon[i]}`;
    if (!hubs.has(key)) hubs.set(key, { x: px[i], y: py[i], lat: data.lat[i], lon: data.lon[i], items: [] });
    hubs.get(key).items.push(i);
  }
  const hubList = [...hubs.values()].sort((a, b) => a.lat - b.lat);
  const mapHubs = el('g', {}, mapSvg);
  for (const hub of hubList) {
    hub.disc = el('circle', { cx: hub.x.toFixed(2), cy: (-hub.y).toFixed(2), class: 'ecm-hub' }, mapHubs);
    hub.text = el('text', { x: hub.x.toFixed(2), y: (-hub.y + 0.55).toFixed(2), class: 'ecm-hub-text', 'text-anchor': 'middle' }, mapHubs);
  }
  const circle = el('circle', { class: 'ecm-circle' }, mapSvg);
  const pin = el('g', { class: 'ecm-pin' }, mapSvg);
  el('circle', { r: 1.5, class: 'ecm-pin-halo' }, pin);
  el('circle', { r: 0.7, class: 'ecm-pin-core' }, pin);

  // Meaning: rings, then dots.
  const rings = el('g', { class: 'ecm-rings' }, meaningSvg);
  for (const s of [0.9, 0.8, 0.7, 0.6]) {
    const r = ((1 - s) / (SIM_MAX - SIM_MIN)) * R_MAX;
    el('circle', { cx: 50, cy: 50, r: r.toFixed(2), class: 'ecm-ring-line' }, rings);
    const t = el('text', { x: 50, y: (50 - r - 0.8).toFixed(2), class: 'ecm-ring-text', 'text-anchor': 'middle' }, rings);
    t.textContent = s.toFixed(1);
  }
  const meaningDots = el('g', {}, meaningSvg);
  const dotsMeaning = new Array(n);
  const mx = new Float32Array(n);
  const my = new Float32Array(n);
  const topRings = el('g', {}, meaningSvg);
  for (let i = 0; i < n; i++) {
    const r = ((1 - data.sim[i]) / (SIM_MAX - SIM_MIN)) * R_MAX;
    const a = (data.angle[i] * Math.PI) / 180;
    const x = 50 + r * Math.cos(a);
    const y = 50 - r * Math.sin(a);
    mx[i] = x;
    my[i] = y;
    dotsMeaning[i] = el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: 0.9, class: 'ecm-pt' }, meaningDots);
    if (topAll.has(i)) el('circle', { cx: x.toFixed(2), cy: y.toFixed(2), r: 2.1, class: 'ecm-top' }, topRings);
  }
  const queryMark = el('g', { class: 'ecm-query' }, meaningSvg);
  el('circle', { cx: 50, cy: 50, r: 1.8, class: 'ecm-query-core' }, queryMark);
  const qt = el('text', { x: 50, y: 56, class: 'ecm-query-text', 'text-anchor': 'middle' }, queryMark);
  qt.textContent = `“${data.query}”`;
  const hoverRing = el('circle', { r: 2.6, class: 'ecm-hover', visibility: 'hidden' }, meaningSvg);
  const card = html('div', { class: 'ecm-card', role: 'tooltip', hidden: '' });
  meaningPane.append(card);
  let ok = new Uint8Array(n);
  let shopper = { lat: lat0, lon: lon0 };

  /* ---- render --------------------------------------------------------------- */
  const fmt = (v) => v.toLocaleString('en-US');
  function render() {
    const lat = lat0 + state.y / KY;
    const lon = lon0 + state.x / kx;
    const maxR = state.radius * 1000;
    const eligible = [];
    for (let i = 0; i < n; i++) {
      if (!hasLocation[i]) continue;
      if (state.stockOnly && !inStock(i)) continue;
      if (haversine(lat, lon, data.lat[i], data.lon[i]) <= maxR) eligible.push(i);
    }
    ok = new Uint8Array(n);
    for (const i of eligible) ok[i] = 1;
    shopper = { lat, lon };
    if (hovered !== null) showCard(hovered);

    for (let i = 0; i < n; i++) {
      dotsMeaning[i].setAttribute('class', ok[i] ? `ecm-pt is-on l${data.label[i]}` : 'ecm-pt');
    }
    for (const hub of hubList) {
      let count = 0;
      for (const i of hub.items) count += ok[i];
      hub.disc.setAttribute('r', (0.9 + 0.085 * Math.sqrt(count)).toFixed(2));
      hub.disc.setAttribute('class', count ? 'ecm-hub is-on' : 'ecm-hub');
      hub.text.textContent = count ? String(count) : '';
    }
    circle.setAttribute('cx', state.x.toFixed(2));
    circle.setAttribute('cy', (-state.y).toFixed(2));
    circle.setAttribute('r', state.radius);
    pin.setAttribute('transform', `translate(${state.x.toFixed(2)} ${(-state.y).toFixed(2)})`);

    placeButtons.forEach((b, k) => {
      const dx = (PLACES[k][2] - lon0) * kx - state.x;
      const dy = (PLACES[k][1] - lat0) * KY - state.y;
      b.setAttribute('aria-pressed', String(Math.hypot(dx, dy) < 0.15));
    });
    stockChip.setAttribute('aria-pressed', String(state.stockOnly));
    radiusValue.textContent = `${state.radius} km`;

    const topReach = [...topAll].filter((i) => ok[i]).length;
    statEligible.replaceChildren(html('div', { class: 'ecm-stat-v', text: fmt(eligible.length) }), html('div', { class: 'ecm-stat-k', text: `of ${fmt(n)} products are eligible` }));
    statTop.replaceChildren(html('div', { class: 'ecm-stat-v', text: `${topReach} of ${TOP}` }), html('div', { class: 'ecm-stat-k', text: 'best matches overall are eligible' }));
    statMissing.replaceChildren(html('div', { class: 'ecm-stat-v', text: fmt(missing) }), html('div', { class: 'ecm-stat-k', text: 'have no location, so a geo filter never returns them' }));

    const best = eligible.sort((a, b) => data.sim[b] - data.sim[a]).slice(0, 5);
    list.replaceChildren();
    if (!best.length) {
      list.append(html('li', { class: 'ecm-empty', text: 'No eligible products. Widen the radius or move the shopper.' }));
    }
    best.forEach((i, rank) => {
      const d = haversine(lat, lon, data.lat[i], data.lon[i]) / 1000;
      list.append(
        html(
          'li',
          { class: 'ecm-row' },
          html('span', { class: 'ecm-rank', text: String(rank + 1) }),
          html('span', { class: 'ecm-main' }, html('span', { class: 'ecm-name', text: data.name[i] }), html('span', { class: `ecm-badge l${data.label[i]}`, text: LABELS[data.label[i]] })),
          html('span', { class: 'ecm-nums' }, html('span', { class: 'ecm-num', text: data.sim[i].toFixed(3) }), html('span', { class: 'ecm-num ecm-num--dim', text: `${d.toFixed(1)} km` }))
        )
      );
    });
    status.textContent = `${eligible.length} of ${n} products eligible within ${state.radius} kilometers. ${topReach} of the ${TOP} best matches overall are eligible.`;
  }

  /* ---- hover card ------------------------------------------------------------ */
  // The card says what the dot is, in the shop's own terms: name, WANDS label,
  // class and category path, rating, similarity to the query, and whether the
  // product is inside the shopper's circle right now. WANDS ships no images, so the
  // card is text only.
  let hovered = null;
  const lastTwo = (path) => path.split(' / ').slice(-2).join(' / ');
  function showCard(i) {
    hovered = i;
    const d = hasLocation[i] ? haversine(shopper.lat, shopper.lon, data.lat[i], data.lon[i]) / 1000 : null;
    const status = !hasLocation[i] ? 'No pickup location' : ok[i] ? 'Eligible now' : state.stockOnly && !inStock(i) ? 'Out of stock' : 'Outside the circle';
    const rating = data.rating[i] === null ? 'No rating' : `${data.rating[i].toFixed(1)} stars, ${fmt(data.ratings[i])} ratings`;
    card.replaceChildren(
      html('div', { class: 'ecm-card-top' }, html('span', { class: `ecm-badge l${data.label[i]}`, text: LABELS[data.label[i]] }), html('span', { class: `ecm-card-status${ok[i] ? ' is-ok' : ''}`, text: status })),
      html('div', { class: 'ecm-card-name', text: data.name[i] }),
      html('div', { class: 'ecm-card-meta', text: data.cls[i] || 'No class in WANDS' }),
      html('div', { class: 'ecm-card-meta', text: data.cats[data.cat[i]] ? lastTwo(data.cats[data.cat[i]]) : 'No category in WANDS' }),
      html('div', { class: 'ecm-card-meta', text: rating }),
      html('div', { class: 'ecm-card-nums' }, html('span', { text: `similarity ${data.sim[i].toFixed(3)}` }), html('span', { text: d === null ? 'no distance' : `${d.toFixed(1)} km away` }))
    );
    card.hidden = false;
    hoverRing.setAttribute('cx', mx[i].toFixed(2));
    hoverRing.setAttribute('cy', my[i].toFixed(2));
    hoverRing.setAttribute('visibility', 'visible');
    const box = meaningSvg.getBoundingClientRect();
    const paneBox = meaningPane.getBoundingClientRect();
    const scale = Math.min(box.width, box.height) / 100;
    const cx = box.left - paneBox.left + box.width / 2 + (mx[i] - 50) * scale;
    const cy = box.top - paneBox.top + box.height / 2 + (my[i] - 50) * scale;
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    const left = Math.max(8, Math.min(paneBox.width - w - 8, cx - w / 2));
    const top = cy + 14 + h > paneBox.height ? cy - h - 14 : cy + 14;
    card.style.left = `${left}px`;
    card.style.top = `${Math.max(8, top)}px`;
  }
  function hideCard() {
    hovered = null;
    card.hidden = true;
    hoverRing.setAttribute('visibility', 'hidden');
  }
  const nearest = (event) => {
    const box = meaningSvg.getBoundingClientRect();
    const scale = Math.min(box.width, box.height) / 100;
    const x = 50 + (event.clientX - (box.left + box.width / 2)) / scale;
    const y = 50 + (event.clientY - (box.top + box.height / 2)) / scale;
    let best = null;
    let bestD = 2.4 * 2.4;
    for (let i = 0; i < n; i++) {
      const d = (mx[i] - x) ** 2 + (my[i] - y) ** 2;
      // Prefer eligible products when dots overlap.
      if (d < bestD || (best !== null && d < bestD + 0.4 && ok[i] && !ok[best])) {
        best = i;
        bestD = d;
      }
    }
    return best;
  };
  meaningSvg.addEventListener('pointermove', (event) => {
    const i = nearest(event);
    if (i === null) hideCard();
    else if (i !== hovered) showCard(i);
  });
  meaningSvg.addEventListener('pointerdown', (event) => {
    const i = nearest(event);
    if (i === null) hideCard();
    else showCard(i);
  });
  meaningSvg.addEventListener('pointerleave', hideCard);

  /* ---- interaction ----------------------------------------------------------- */
  let drag = null;
  const toKm = (event) => {
    const box = mapSvg.getBoundingClientRect();
    const scale = Math.min(box.width / (VIEW.x1 - VIEW.x0), box.height / (VIEW.y1 - VIEW.y0));
    const w = (VIEW.x1 - VIEW.x0) * scale;
    const h = (VIEW.y1 - VIEW.y0) * scale;
    const left = box.left + (box.width - w) / 2;
    const top = box.top + (box.height - h) / 2;
    return { x: VIEW.x0 + (event.clientX - left) / scale, y: VIEW.y1 - (event.clientY - top) / scale };
  };
  mapSvg.addEventListener('pointerdown', (event) => {
    const p = toKm(event);
    drag = { dx: state.x - p.x, dy: state.y - p.y };
    mapSvg.setPointerCapture(event.pointerId);
    mapSvg.classList.add('is-drag');
    state.x = p.x + drag.dx;
    state.y = p.y + drag.dy;
    render();
  });
  mapSvg.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const p = toKm(event);
    state.x = Math.max(VIEW.x0, Math.min(VIEW.x1, p.x + drag.dx));
    state.y = Math.max(VIEW.y0, Math.min(VIEW.y1, p.y + drag.dy));
    render();
  });
  const end = () => {
    drag = null;
    mapSvg.classList.remove('is-drag');
  };
  mapSvg.addEventListener('pointerup', end);
  mapSvg.addEventListener('pointercancel', end);
  mapSvg.addEventListener('keydown', (event) => {
    const step = event.shiftKey ? 3 : 1;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    const m = moves[event.key];
    if (!m) return;
    event.preventDefault();
    state.x = Math.max(VIEW.x0, Math.min(VIEW.x1, state.x + m[0]));
    state.y = Math.max(VIEW.y0, Math.min(VIEW.y1, state.y + m[1]));
    render();
  });

  render();
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
