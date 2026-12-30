// Fictional florists offering pickup today. Each row gives the shop name,
// match score for "red roses", and km east and north of Amsterdam's center.
// Basemap © OpenStreetMap contributors, ODbL, via OpenFreeMap.
const items = [
  ['Velvet Bud', 0.96, -17.5, -6.5],
  ['Poppy Club', 0.92, 6.2, 5.2],
  ['Bud Stop', 0.90, 1.961, -0.501],
  ['Bloom Lab', 0.89, 5.202, 11.324],
  ['Tulip Cart', 0.87, -1.244, -1.755],
  ['Flora Loft', 0.84, -3.046, -12.717],
  ['Marigold', 0.81, 1.827, -11.258],
  ['Snapdragon', 0.80, -6.118, 4],
  ['Petal Mill', 0.77, 22.721, 3.205],
  ['Buttercup', 0.71, -7.646, 2.713],
  ['Rosa Lane', 0.96, 2.401, 1.699],
  ['Fern Lane', 0.92, 11.051, 17.633],
  ['Flora West', 0.90, -5.835, -2.791],
  ['Stem & Co.', 0.89, -9.117, 9.347],
  ['Sweet Pea', 0.87, -1.861, 1.876],
  ['Daisy Lane', 0.84, 13.287, -6.358],
  ['Rose & Rye', 0.81, -4.575, 4.522],
  ['Field Day', 0.80, 8.053, -5.202],
  ['Orchid Row', 0.77, 9.432, -1.479],
  ['Poppy Pier', 0.71, -0.994, 0.126],
  ['Petal Post', 0.96, 6.617, 2.682],
  ['The Posy', 0.92, 3.94, 8.358],
  ['Stem Studio', 0.90, -9.666, -8.052],
  ['Moss House', 0.89, -22.616, 0.615],
  ['Green Door', 0.87, -13.278, -0.498],
  ['Sprig', 0.84, 6.553, 6.996],
  ['Posy Pop', 0.81, 10.639, -14.956],
  ['Moss & Ivy', 0.80, 7.968, 5.286],
  ['Garden Gate', 0.77, -6.168, 0.682],
  ['Bloom Box', 0.71, -5.1, -16.919],
  ['Fleur House', 0.96, 13.92, -8.547],
  ['Ivy House', 0.92, -19.17, 10.394],
  ['Pink Fern', 0.90, -0.266, 5.984],
  ['Botany Bay', 0.89, 12.571, -9.541],
  ['Violet Sky', 0.87, 14.587, -15.844],
  ['The Bunch', 0.84, 10.722, 11.513],
  ['Floraison', 0.81, -10.177, 9.126],
  ['Pansy Post', 0.80, 4.422, -6.722],
  ['Flora Fox', 0.77, 4.37, -8.383],
  ['Honey Stem', 0.71, -8.511, 0.89],
  ['Ruby Stem', 0.96, -0.226, -2.738],
  ['Wild Bloom', 0.92, -4.324, 4.316],
  ['Lotus Lane', 0.90, 22.793, 1.273],
  ['Briar Rose', 0.89, -12.264, -0.244],
  ['Bee & Bud', 0.87, -0.027, -2.569],
  ['Lilac Loft', 0.84, -2.324, 11.577],
  ['Petal Park', 0.81, -16.532, 6.789],
  ['Lily Pad', 0.80, 0.694, 1.121],
  ['Bud Barn', 0.77, -10.989, -3.619],
  ['Tulip Loft', 0.71, -9.447, -3.169],
  ['Rose Room', 0.96, -18.184, -9.102],
  ['June & Co.', 0.92, -1.699, -11.877],
  ['Petal Bar', 0.90, -3.638, 11.475],
  ['Fresh Cut', 0.89, 7.745, -12.616],
  ['Misty Rose', 0.87, 4.161, -3.65],
  ['Blush', 0.84, -4.375, 0.443],
  ['Red Finch', 0.81, 0.076, 0.296],
  ['Stem Spot', 0.80, 0.39, -15.713],
  ['Mint Leaf', 0.77, 0.933, 1.578],
  ['Sage & Co.', 0.71, -1.769, 0.693],
].map(([name, sim, x, y]) => ({ name, sim, x, y }));

const MAP_URL = '/articles_data/ecommerce-search/amsterdam-basemap.json';
const NS = 'http://www.w3.org/2000/svg';
const XR = 24; // half width of the map in km
const RADIUS = 15;
const GEO_W = 0.15;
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

export async function mount(node) {
  let base;
  try {
    const response = await fetch(MAP_URL);
    if (!response.ok) throw new Error(`Map request failed: ${response.status}`);
    base = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('hero-map:', error);
    return;
  }

  const state = { sx: -5, sy: 1 };

  node.classList.add('ecg');
  node.replaceChildren();
  const frame = html('div', { class: 'ecg-frame' });
  node.append(frame);

  const mapBox = html('div', { class: 'ecg-map' });
  frame.append(mapBox);

  const svg = el('svg', { class: 'ecg-svg', role: 'application', tabindex: '0', 'aria-label': 'Map of Amsterdam and its surroundings with simulated pickup offers. Drag the shopper pin, or use the arrow keys, to move it.' }, null);
  const radius = html('span', { class: 'ecg-radius', text: `${RADIUS} km radius` });
  mapBox.append(svg, radius);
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
  // Keep the center clear for the pin and ranking labels.
  const places = base.places.filter(([name, type]) => type === 'city' && name !== 'Amsterdam');
  const zone = el('circle', { class: 'ecg-zone' }, svg);
  const heat = el('circle', { class: 'ecg-heat', fill: 'url(#ecg-decay)' }, svg);
  const dotLayer = el('g', {}, svg);
  const dots = items.map((p) => {
    const c = el('circle', { class: 'ecg-dot' }, dotLayer);
    const t = el('title', {}, c);
    t.textContent = `${p.name}: similarity ${p.sim.toFixed(3)}`;
    return c;
  });
  const rankLayer = el('g', {}, svg);
  frame.append(html('div', { class: 'ecg-key' },
    html('span', { class: 'ecg-hint' }, 'Drag the pin', html('span', { text: ' to change your location.' })),
    html('span', { class: 'ecg-match', text: 'Match' }),
    html('span', { class: 'ecg-bonus', text: 'Proximity bonus' })
  ));
  const list = html('ol', { class: 'ecg-results', 'aria-label': 'Top florists by match score plus proximity bonus' });
  frame.append(list);
  const ranks = [0, 1, 2].map((k) => {
    const g = el('g', { class: 'ecg-rank' }, rankLayer);
    const line = el('line', {}, g);
    const badge = el('g', {}, g);
    el('circle', { r: 11 }, badge);
    const t = el('text', { 'text-anchor': 'middle', y: 4 }, badge);
    t.textContent = String(k + 1);
    const name = html('strong', { 'aria-live': 'polite' });
    const distance = html('span');
    const bonus = html('span', { class: 'ecg-bonus' });
    const similarity = html('span', { class: 'ecg-match' });
    const track = html('span', { class: 'ecg-track', role: 'img' }, similarity, bonus);
    const total = html('strong', { class: 'ecg-score' });
    const row = html('li', {}, name, distance, total, track);
    list.append(row);
    return { g, line, badge, row, name, distance, similarity, bonus, track, total };
  });
  const pin = el('g', { class: 'ecg-pin' }, svg);
  el('circle', { r: 10, class: 'ecg-pin-ring' }, pin);
  el('circle', { r: 4, class: 'ecg-pin-dot' }, pin);
  const pinText = el('text', { class: 'ecg-you', y: 25, 'text-anchor': 'middle' }, pin);
  pinText.textContent = 'You';
  let W = 0;
  let H, ppk;
  const px = (x) => W / 2 + x * ppk;
  const py = (y) => H / 2 - y * ppk;

  function layout() {
    W = Math.round(svg.getBoundingClientRect().width) || 540;
    // Fit every pickup in a landscape viewport without stretching distances.
    H = Math.round(W * 0.62);
    ppk = H / 38;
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
      const cy = py(y);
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

    dots.forEach((dot, i) => {
      dot.setAttribute('cx', px(items[i].x));
      dot.setAttribute('cy', py(items[i].y));
      dot.setAttribute('r', W < 360 ? 3.5 : 4.5);
    });
  }

  function render() {
    const { sx, sy } = state;
    for (const r of [zone, heat]) {
      r.setAttribute('cx', px(sx));
      r.setAttribute('cy', py(sy));
    }
    pinText.setAttribute('y', py(sy) > H - 29 ? -16 : 25);
    pin.setAttribute('transform', `translate(${px(sx)} ${py(sy)})`);
    const rows = items.map((p, i) => {
      const d = Math.hypot(p.x - sx, p.y - sy);
      const bonus = GEO_W * decay(d);
      dots[i].classList.toggle('is-off', d > RADIUS);
      return { p, d, bonus, score: p.sim + bonus };
    });
    const top = rows.filter(r => r.d <= RADIUS).sort((a, b) => b.score - a.score).slice(0, ranks.length);

    radius.classList.toggle('is-right', sx < 0 && sy > 10);

    // Offset crowded badges, keeping a leader line to the actual pickup.
    const occupied = [[px(sx), py(sy)], [px(sx), py(sy) + 21]];
    ranks.forEach(({ g, line, badge, row, name, distance, similarity, bonus, track, total }, k) => {
      const result = top[k];
      row.hidden = !result;
      g.style.display = result ? '' : 'none';
      if (!result) return;
      const x = px(result.p.x);
      const y = py(result.p.y);
      const offsets = [[0, 0], [26, 0], [-26, 0], [0, 26], [0, -26], [22, 22], [-22, 22], [22, -22], [-22, -22]];
      const [dx, dy] = offsets.find(([a, b]) =>
        x + a >= 12 && x + a <= W - 12 && y + b >= 12 && y + b <= H - 12 &&
        occupied.every(([u, v]) => Math.hypot(x + a - u, y + b - v) >= 24)) || [0, 0];
      occupied.push([x + dx, y + dy]);
      g.setAttribute('transform', `translate(${x} ${y})`);
      line.setAttribute('x2', dx);
      line.setAttribute('y2', dy);
      badge.setAttribute('transform', `translate(${dx} ${dy})`);
      if (name.title !== result.p.name) {
        name.textContent = result.p.name;
        name.setAttribute('aria-label', result.p.name);
        name.title = result.p.name;
        similarity.style.width = `${100 * result.p.sim / (1 + GEO_W)}%`;
      }
      distance.textContent = result.d.toFixed(1) + ' km';
      bonus.style.width = `${100 * result.bonus / (1 + GEO_W)}%`;
      track.title = `Match ${result.p.sim.toFixed(3)} + proximity bonus ${result.bonus.toFixed(3)}`;
      track.setAttribute('aria-label', track.title);
      total.textContent = result.score.toFixed(3);
    });
  }

  /* interaction: drag the pin or use the arrow keys */
  const place = (event) => {
    const box = svg.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * W;
    const y = ((event.clientY - box.top) / box.height) * H;
    state.sx = Math.max(-XR + 2, Math.min(XR - 2, (x - W / 2) / ppk));
    state.sy = Math.max(-17, Math.min(17, (H / 2 - y) / ppk));
    render();
  };
  svg.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    svg.setPointerCapture(event.pointerId);
    place(event);
  });
  svg.addEventListener('pointermove', (event) => {
    if (svg.hasPointerCapture(event.pointerId)) place(event);
  });
  svg.addEventListener('keydown', (event) => {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
    if (!k) return;
    event.preventDefault();
    state.sx = Math.max(-XR + 2, Math.min(XR - 2, state.sx + k[0]));
    state.sy = Math.max(-17, Math.min(17, state.sy + k[1]));
    render();
  });

  new ResizeObserver(([entry]) => {
    if (!entry.contentRect.width || Math.round(entry.contentRect.width) === W) return;
    layout();
    render();
  }).observe(mapBox);

  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
