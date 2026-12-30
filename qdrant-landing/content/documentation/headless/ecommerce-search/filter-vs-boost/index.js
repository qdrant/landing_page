/*
 * filter-vs-boost island for the e-commerce search tutorial (Step 2, the geo filter).
 *
 * The radius slider updates the Python filter and the simulated pickup map.
 * Each dot is an offer with coordinates for WANDS query 418.
 *
 * Real data: product names, WANDS labels, and BGE small English v1.5 similarity,
 * from static/articles_data/ecommerce-search/wands-418.json. Simulated, as in the
 * tutorial: pickup coordinates and stock. On the map each product keeps its real
 * distance from the shopper and gets a fixed, pseudo-random direction around
 * Amsterdam. The basemap is OpenStreetMap data from amsterdam-basemap.json.
 * (c) OpenStreetMap contributors, ODbL.
 *
 * Colors follow the documentation theme.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const MAP_URL = '/articles_data/ecommerce-search/amsterdam-basemap.json';
const NS = 'http://www.w3.org/2000/svg';
const VIEW = 21; // half width and height of the map in km
const TOP = 5;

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

const heading = text => html('span', { class: 'ecf-title', text });
const DELLS_ID = 18777;
let catalog;

async function load(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
  return response.json();
}

async function loadCatalog() {
  const data = await load(DATA_URL);
  const [lat0, lon0] = data.origin;
  const items = [];
  for (let i = 0; i < data.id.length; i++) {
    items.push({ stocked: Boolean(data.flags[i] & 1), id: data.id[i], name: data.name[i], sim: data.sim[i], km: data.lat[i] === null ? Infinity : haversine(lat0, lon0, data.lat[i], data.lon[i]) });
  }
  return items.sort((a, b) => b.sim - a.sim);
}

function renderList(list, offers) {
  list.replaceChildren(...offers.map((p, i) =>
    html('li', { class: p.id === DELLS_ID ? 'ecf-top-row is-tracked' : 'ecf-top-row' },
      html('span', { class: 'ecf-rank-n', text: String(i + 1) }),
      html('span', { class: 'ecf-top-name', text: p.name, title: p.name }),
      html('span', { class: 'ecf-top-km', text: !p.stocked ? 'Sold out' : Number.isFinite(p.km) ? `${p.km.toFixed(2)} km` : 'No pickup', 'data-available': String(p.stocked) }),
      html('span', { class: 'ecf-score', text: p.sim.toFixed(3) })
    )
  ));
}

export async function mount(node) {
  const baseline = node.querySelector('[data-baseline]');
  const code = node.querySelector('qdrant-live-code');
  let items, base;
  try {
    catalog ??= loadCatalog();
    [items, base] = await Promise.all([catalog, baseline ? null : load(MAP_URL)]);
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('filter-vs-boost:', error);
    return;
  }

  node.classList.add('ecf');
  node.replaceChildren();
  const lab = html('div', { class: 'ecf-lab' });
  node.append(lab);

  if (baseline) {
    const top = items.slice(0, TOP);
    const list = html('ol', { class: 'ecf-top', 'aria-label': 'Unfiltered results' });
    const hint = html('span', { class: 'ecf-hint', text: 'Distance · Score' });
    baseline.hidden = false;
    renderList(list, top);
    lab.append(html('div', { class: 'ecf-body' },
      html('div', { class: 'ecf-pane' }, heading('Vector search for "writing desk"'), baseline),
      html('div', { class: 'ecf-pane' }, html('div', { class: 'ecf-pane-head' }, heading('Top 5 by similarity'), hint), list,
        html('span', { class: 'ecf-hint', text: 'The closest of these desks came in fifth.' })
      )
    ));
  } else {
    mountFilters(node, lab, code, items, base);
  }
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}

function mountFilters(node, lab, code, items, base) {
  // Spread offers at the same pickup hub along an arc so the map always
  // preserves their distance from the shopper, even near the cutoff.
  const rings0 = base.water.map((poly) => {
    const r = poly[0];
    const pts = [];
    for (let i = 0; i < r.length; i += 2) pts.push([r[i] / 100, r[i + 1] / 100]);
    return pts;
  });
  const onLand = (x, y) => !rings0.some((ring) => inside(ring, x, y));
  const hubs = new Map();
  const mapped = items.filter(p => Number.isFinite(p.km));
  for (const p of mapped) {
    const key = Math.round(p.km * 10);
    if (!hubs.has(key)) {
      const random = rng(key + 17);
      let angle;
      for (let tries = 0; tries < 120; tries++) {
        angle = random() * 2 * Math.PI;
        if (onLand(p.km * Math.cos(angle), p.km * Math.sin(angle))) break;
      }
      hubs.set(key, angle);
    }
    const angle = hubs.get(key) + (rng(p.id + 5)() - 0.5) * 1.8 / p.km;
    p.x = p.km * Math.cos(angle);
    p.y = p.km * Math.sin(angle);
  }

  /* controls */
  const bar = html('div', { class: 'ecf-bar' });
  const slider = html('input', { type: 'range', min: '2000', max: '20000', step: '1', 'aria-label': 'Pickup radius in meters' });
  const value = html('span', { class: 'ecf-val' });
  const enabled = html('input', { type: 'checkbox' });
  enabled.addEventListener('change', () => code.set({ nearby: enabled.checked }));
  const label = html('div', { class: 'ecf-label-row' },
    html('label', { class: 'ecf-label' }, enabled, 'Pickup radius'), value);
  const setRadius = () => code.set({ radius: slider.valueAsNumber });
  slider.addEventListener('input', setRadius);
  // Arrow keys move in half-kilometer steps. The editor accepts individual meters.
  slider.addEventListener('keydown', (event) => {
    const delta = { ArrowLeft: -500, ArrowDown: -500, ArrowRight: 500, ArrowUp: 500 }[event.key];
    if (!delta) return;
    event.preventDefault();
    slider.value = String(slider.valueAsNumber + delta);
    setRadius();
  });
  const presets = html('div', { class: 'ecf-presets' });
  for (const km of [5, 15]) {
    const button = html('button', { type: 'button', text: `${km} km` });
    button.addEventListener('click', () => {
      slider.value = String(km * 1000);
      setRadius();
    });
    presets.append(button);
  }
  bar.append(html('div', { class: 'ecf-slider' }, label, slider), presets);

  // Winners can share a pickup point. Keep their coordinates
  // intact and move the numbered labels away from other points and the pin.
  function rankMarkers(layer) {
    return Array.from({ length: TOP }, (_, index) => {
      const g = el('g', {}, layer);
      const line = el('line', { stroke: 'var(--im-fg)' }, g);
      el('circle', { class: 'ecf-ring', r: 7 }, g);
      const text = el('text', { class: 'ecf-rank', 'text-anchor': 'middle' }, g);
      text.textContent = String(index + 1);
      return { g, line, text };
    });
  }

  function positionRanks(markers, points, obstacles = []) {
    const occupied = points.filter(Boolean).concat(obstacles);
    markers.forEach(({ g, line, text }, k) => {
      g.style.opacity = points[k] ? '1' : '0';
      if (!points[k]) return;
      const [x, y] = points[k];
      g.style.transform = `translate(${x}px, ${y}px)`;
      const [dx, dy] = [[16, 0], [-16, 0], [0, -16], [0, 16], [16, 16], [-16, -16]]
        .find(([a, b]) => occupied.every(([u, v]) => Math.hypot(x + a - u, y + b - v) >= 14)) || [16, -16];
      occupied.push([x + dx, y + dy]);
      line.setAttribute('x2', dx);
      line.setAttribute('y2', dy);
      text.setAttribute('x', dx);
      text.setAttribute('y', dy + 4);
    });
  }

  const km2 = (v) => (v / 100).toFixed(2);
  const polyPath = (polys) => polys.map((rs) => rs.map((r) => 'M' + r.map((v, i) => (i % 2 ? ',' : i ? 'L' : '') + km2(v)).join('') + 'Z').join('')).join('');
  const linePath = (lines) => lines.map((r) => 'M' + r.map((v, i) => (i % 2 ? ',' : i ? 'L' : '') + km2(v)).join('')).join('');
  const mapBox = html('div', { class: 'ecf-map' });
  const mapSvg = el('svg', { class: 'ecf-msvg', role: 'img', 'aria-label': 'Map of simulated pickup points around the shopper. Excluded offers are grayed out. The top five are ringed.' });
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
  const mDots = mapped.map((p) => el('circle', { class: 'ecf-mdot', r: 3.4 }, mapSvg));
  const mRings = rankMarkers(mapSvg);
  const mPin = el('g', {}, mapSvg);
  el('circle', { class: 'ecf-pin-ring', r: 8 }, mPin);
  el('circle', { class: 'ecf-pin-dot', r: 3 }, mPin);

  let MW = 360;
  const mppk = () => MW / (2 * VIEW);
  const mx = (x) => MW / 2 + x * mppk();
  const my = (y) => MW / 2 - y * mppk();
  function mapLayout() {
    MW = Math.max(240, Math.round(mapSvg.getBoundingClientRect().width) || 360);
    mapSvg.setAttribute('viewBox', `0 0 ${MW} ${MW}`);
    mapSvg.style.height = `${MW}px`;
    mapped.forEach((p, i) => {
      mDots[i].setAttribute('cx', mx(p.x));
      mDots[i].setAttribute('cy', my(p.y));
    });
    mLand.setAttribute('width', MW);
    mLand.setAttribute('height', MW);
    mScale.setAttribute('transform', `translate(${MW / 2} ${MW / 2}) scale(${mppk()} ${-mppk()})`);
    mCredit.setAttribute('x', MW - 6);
    mCredit.setAttribute('y', MW - 6);
    mPin.setAttribute('transform', `translate(${MW / 2} ${MW / 2})`);
  }
  const count = html('span', { class: 'ecf-count' });
  const topList = html('ol', { class: 'ecf-top', 'aria-label': 'Results with selected filters' });
  const body = html('div', { class: 'ecf-body' },
    html('div', { class: 'ecf-pane' }, heading('Filter during search'), code),
    html('div', { class: 'ecf-pane' },
      html('div', { class: 'ecf-pane-head' }, heading('Top 5'), count), topList,
      heading('Pickup locations'), mapBox)
  );
  const status = html('div', { class: 'ecf-sr', role: 'status', 'aria-live': 'polite' });
  lab.append(bar, body, status);

  function drawMap(radius, eligible, top) {
    mZone.setAttribute('cx', MW / 2);
    mZone.setAttribute('cy', MW / 2);
    mZone.setAttribute('r', radius * mppk());
    mapped.forEach((p, i) => {
      mDots[i].classList.toggle('is-out', !eligible(p));
      mDots[i].classList.toggle('is-sold-out', eligible(p) && !p.stocked);
    });
    positionRanks(mRings, top.map(p => Number.isFinite(p.km) ? [mx(p.x), my(p.y)] : null), [[MW / 2, MW / 2]]);
  }

  function render({ radius: radiusMeters, nearby, stock }) {
    enabled.checked = nearby;
    slider.disabled = !nearby;
    code.controls.radius.disabled = !nearby;
    for (const button of presets.children) button.disabled = !nearby;
    mZone.style.display = nearby ? '' : 'none';
    slider.value = String(radiusMeters);
    const radius = radiusMeters / 1000;
    const eligible = p => (!nearby || p.km <= radius) && (!stock || p.stocked);
    const kept = items.filter(eligible);
    const top = kept.slice(0, TOP);
    count.textContent = nearby || stock ? `${kept.length} eligible` : `All ${items.length.toLocaleString('en-US')} offers`;
    drawMap(radius, eligible, top);
    renderList(topList, top);
    value.textContent = nearby ? `${radius} km` : 'Off';
    slider.setAttribute('aria-valuetext', value.textContent);
    const distance = nearby ? `${radius} kilometers` : 'No distance limit';
    status.textContent = `${distance}, ${kept.length} eligible offers. First result: ${top[0].name}, similarity ${top[0].sim.toFixed(3)}.`;
  }

  mapLayout();
  code.configure({
    radius: { label: 'Pickup radius in meters', min: 2000, max: 20000 },
    nearby: { label: 'Apply pickup radius', optional: true },
    stock: { label: 'Require stock', optional: true },
  }, render);
  new ResizeObserver(() => {
    const w = Math.round(mapSvg.getBoundingClientRect().width);
    if (w && w !== MW) {
      mapLayout();
      render(code.values);
    }
  }).observe(node);
}
