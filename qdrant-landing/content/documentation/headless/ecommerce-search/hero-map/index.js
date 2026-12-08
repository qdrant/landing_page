/*
 * hero-map island for the e-commerce search tutorial.
 *
 * A schematic map of Amsterdam and its surroundings that shows, in three steps,
 * what the tutorial builds: (1) search ranks products by similarity alone,
 * wherever they are; (2) a geo filter keeps only in-stock offers within 15 km of
 * the shopper; (3) a proximity decay and a free-returns bonus re-order what is
 * left. The reader can drag the shopper pin and watch the top five change.
 *
 * Real data: product names and the similarity to the query "writing desk"
 * (BGE small English v1.5), from static/articles_data/ecommerce-search/wands-418.json,
 * limited to the 60 most similar in-stock products. Simulated, as in the tutorial:
 * stock, free returns, and, here, the pickup locations, which are placed around
 * Amsterdam deterministically. The map is a schematic sketch (coastline, the IJ,
 * the IJmeer, the Amstel, the A10 ring road), not survey data, and not to scale
 * in detail.
 *
 * score = similarity + 0.08 * free_returns + 0.15 * decay(distance), with the
 * Gaussian decay of the tutorial (scale 5 km, midpoint 0.5).
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const NS = 'http://www.w3.org/2000/svg';
const LAT0 = 52.3731;
const LON0 = 4.8926;
const KX = 111.32 * Math.cos((LAT0 * Math.PI) / 180);
const KY = 111.0;
const XR = 24; // half width of the map in km
const YR = 21; // half height in km
const RADIUS = 15;
const RETURNS_W = 0.08;
const GEO_W = 0.15;
const SHOWN = 60;
const STEPS = [
  ['search', '1  Search'],
  ['filter', '2  Filter'],
  ['boost', '3  Boost'],
];
const CAPTIONS = {
  search: 'Search ranks by similarity alone. The best match can be anywhere, even on the other side of the coast road.',
  filter: 'The filter keeps in-stock offers within 15 km of the shopper. Everything else disappears, however similar.',
  boost: 'The boost adds a free-returns bonus and a proximity bonus, so nearer offers move up. Nothing is removed.',
};

const project = (lat, lon) => [(lon - LON0) * KX, (lat - LAT0) * KY];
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

// Schematic geography as [lat, lon] lists, projected to kilometers from central Amsterdam.
const SEA = [[52.65, 4.6], [52.55, 4.58], [52.463, 4.56], [52.4, 4.55], [52.37, 4.53], [52.3, 4.48], [52.24, 4.42], [52.15, 4.37], [52.15, 4.0], [52.65, 4.0]].map((p) => project(...p));
const IJMEER = [[52.38, 4.995], [52.355, 5.01], [52.335, 5.06], [52.33, 5.12], [52.34, 5.16], [52.39, 5.17], [52.55, 5.17], [52.55, 5.06], [52.47, 5.03], [52.43, 4.99]].map((p) => project(...p));
const IJ = [[52.463, 4.57], [52.43, 4.7], [52.41, 4.78], [52.395, 4.84], [52.384, 4.89], [52.382, 4.94], [52.378, 4.99]].map((p) => project(...p));
const AMSTEL = [[52.372, 4.896], [52.33, 4.9], [52.29, 4.89], [52.23, 4.86]].map((p) => project(...p));
const PLACES = [
  ['Amsterdam', 52.3731, 4.8926, 'end', -1.6, 2.4],
  ['Haarlem', 52.381, 4.637, 'middle', 0, -1.2],
  ['Zaandam', 52.438, 4.826, 'middle', 0, -1.2],
  ['Amstelveen', 52.296, 4.862, 'middle', 0, 1.2],
  ['Hoofddorp', 52.303, 4.69, 'middle', 0, 1.8],
  ['Almere', 52.375, 5.2, 'middle', 0, -1.2],
  ['IJmeer', 52.43, 5.1, 'middle', 0, 0],
].map(([name, lat, lon, anchor, dx, dy]) => ({ name, p: project(lat, lon), anchor, dx, dy }));

export async function mount(node) {
  let data;
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Data request failed: ${response.status}`);
    data = await response.json();
  } catch (error) {
    node.dispatchEvent(new CustomEvent('island:error', { bubbles: true }));
    console.error('hero-map:', error);
    return;
  }

  // The most similar in-stock products, placed at simulated pickup points around Amsterdam.
  const pool = [];
  for (let i = 0; i < data.id.length; i++) if ((data.flags[i] & 1) === 1) pool.push({ id: data.id[i], name: data.name[i], sim: data.sim[i], ret: (data.flags[i] >> 1) & 1 });
  pool.sort((a, b) => b.sim - a.sim);
  const items = pool.slice(0, SHOWN);
  items.forEach((p, k) => {
    const r = rng(p.id + 7);
    let x = 0;
    let y = 0;
    if (k === 0) {
      // The best match sits far out, so the filter has something to drop.
      [x, y] = [-17.5, -6.5];
    } else if (k === 1) {
      [x, y] = [6.2, 5.2];
    } else {
      for (let tries = 0; tries < 60; tries++) {
        const a = r() * 2 * Math.PI;
        const d = 24 * r() ** 0.9;
        x = Math.cos(a) * d;
        y = Math.sin(a) * d * 0.86;
        if (Math.abs(x) < XR - 1 && Math.abs(y) < YR - 1 && !inside(SEA, x, y) && !inside(IJMEER, x, y)) break;
      }
    }
    p.x = x;
    p.y = y;
    if (k === 1) p.ret = 0;
  });
  const simMin = Math.min(...items.map((p) => p.sim));
  const simMax = Math.max(...items.map((p) => p.sim));
  const scoreMax = simMax + RETURNS_W + GEO_W;

  const state = { step: 'boost', sx: 0, sy: 0 };
  let auto = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  node.classList.add('ecg');
  node.replaceChildren();
  const frame = html('div', { class: 'ecg-frame' });
  node.append(frame);

  const tabs = html('div', { class: 'ecg-tabs', role: 'group', 'aria-label': 'Step' });
  const tabButtons = STEPS.map(([key, label]) => {
    const b = html('button', { class: 'ecg-tab', type: 'button', 'aria-pressed': 'false', text: label });
    b.addEventListener('click', () => {
      auto = false;
      state.step = key;
      render();
    });
    tabs.append(b);
    return b;
  });
  const caption = html('p', { class: 'ecg-caption' });
  const mapBox = html('div', { class: 'ecg-map' });
  const list = html('ol', { class: 'ecg-list' });
  const foot = html('p', { class: 'ecg-foot', text: 'Schematic map. Products and similarities are real WANDS data. Pickup locations, stock, and free returns are simulated.' });
  frame.append(html('div', { class: 'ecg-head' }, tabs, caption), mapBox, list, foot);

  const svg = el('svg', { class: 'ecg-svg', role: 'application', tabindex: '0', 'aria-label': 'Map of Amsterdam with simulated pickup offers. Drag the shopper pin, or use the arrow keys, to move it.' }, null);
  mapBox.append(svg);
  const defs = el('defs', {}, svg);
  const grad = el('radialGradient', { id: 'ecg-decay' }, defs);
  for (let k = 0; k <= 10; k++) {
    const d = (k / 10) * RADIUS;
    el('stop', { offset: `${k * 10}%`, 'stop-color': 'var(--im-sky)', 'stop-opacity': (decay(d) * 0.42).toFixed(3) }, grad);
  }
  const land = el('rect', { class: 'ecg-land' }, svg);
  const geo = el('g', {}, svg);
  const sea = el('path', { class: 'ecg-water' }, geo);
  const meer = el('path', { class: 'ecg-water' }, geo);
  const ij = el('path', { class: 'ecg-river ecg-river-wide' }, geo);
  const amstel = el('path', { class: 'ecg-river' }, geo);
  const bos = el('ellipse', { class: 'ecg-park' }, geo);
  const ring = el('ellipse', { class: 'ecg-ring' }, geo);
  const ringLabel = el('text', { class: 'ecg-place ecg-dim', 'text-anchor': 'middle' }, geo);
  ringLabel.textContent = 'A10';
  const placeNodes = PLACES.map((pl) => {
    const t = el('text', { class: 'ecg-place', 'text-anchor': pl.anchor }, geo);
    t.textContent = pl.name;
    return t;
  });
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
    html('span', { class: 'ecg-key' }, html('i', { class: 'ecg-sw ecg-sw-off' }), document.createTextNode('Filtered out')),
    html('span', { class: 'ecg-key ecg-key-size' }, document.createTextNode('Bigger = higher score'))
  );
  mapBox.append(legend);

  let W = 540;
  let H = 463;
  let ppk = W / (2 * XR);
  const px = (x) => W / 2 + x * ppk;
  const py = (y) => H / 2 - y * ppk;
  const pathOf = (pts, close) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`).join('') + (close ? 'Z' : '');

  function layout() {
    W = Math.max(300, Math.round(svg.getBoundingClientRect().width) || 540);
    H = Math.round((W * YR) / XR);
    ppk = W / (2 * XR);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.style.height = `${H}px`;
    land.setAttribute('width', W);
    land.setAttribute('height', H);
    sea.setAttribute('d', pathOf(SEA, true));
    meer.setAttribute('d', pathOf(IJMEER, true));
    ij.setAttribute('d', pathOf(IJ));
    ij.style.strokeWidth = `${Math.max(5, ppk * 1.1)}px`;
    amstel.setAttribute('d', pathOf(AMSTEL));
    const [bx, by] = project(52.322, 4.832);
    bos.setAttribute('cx', px(bx));
    bos.setAttribute('cy', py(by));
    bos.setAttribute('rx', 2.3 * ppk);
    bos.setAttribute('ry', 1.6 * ppk);
    const [rx0, ry0] = project(52.36, 4.89);
    ring.setAttribute('cx', px(rx0));
    ring.setAttribute('cy', py(ry0));
    ring.setAttribute('rx', 7.5 * ppk);
    ring.setAttribute('ry', 5.2 * ppk);
    ringLabel.setAttribute('x', px(rx0) + 7.5 * ppk + 6);
    ringLabel.setAttribute('y', py(ry0) + 4);
    ringLabel.setAttribute('text-anchor', 'start');
    PLACES.forEach((pl, k) => {
      placeNodes[k].setAttribute('x', px(pl.p[0] + pl.dx));
      placeNodes[k].setAttribute('y', py(pl.p[1] + pl.dy));
    });
    zone.setAttribute('r', RADIUS * ppk);
    heat.setAttribute('r', RADIUS * ppk);
  }

  function render() {
    layout();
    const { step, sx, sy } = state;
    const filtered = step !== 'search';
    const boosted = step === 'boost';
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

    list.replaceChildren();
    top.forEach((r, k) =>
      list.append(
        html(
          'li',
          { class: 'ecg-row' },
          html('span', { class: 'ecg-n', text: String(k + 1) }),
          html('span', { class: 'ecg-name', text: r.p.name }),
          html('span', { class: 'ecg-km', text: `${r.d.toFixed(1)} km` }),
          html('span', { class: 'ecg-score', text: boosted ? `${r.p.sim.toFixed(2)} + ${r.bonus.toFixed(2)}` : r.p.sim.toFixed(2) })
        )
      )
    );
    caption.textContent = CAPTIONS[step];
    tabButtons.forEach((b, k) => b.setAttribute('aria-pressed', String(STEPS[k][0] === step)));
    const kept = rows.filter((r) => r.ok).length;
    status.textContent = `${STEPS.find((s) => s[0] === step)[1].trim()}. ${kept} of ${items.length} offers eligible. First result: ${top[0] ? top[0].p.name : 'none'}, ${top[0] ? top[0].d.toFixed(1) : ''} kilometers away.`;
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
    auto = false;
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
    auto = false;
    state.sx = Math.max(-XR + 2, Math.min(XR - 2, state.sx + k[0]));
    state.sy = Math.max(-YR + 2, Math.min(YR - 2, state.sy + k[1]));
    render();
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

  // Walk through the three steps until the reader takes over.
  if (auto) {
    state.step = 'search';
    render();
    const timer = setInterval(() => {
      if (!auto || !node.isConnected) {
        clearInterval(timer);
        return;
      }
      state.step = STEPS[(STEPS.findIndex((s) => s[0] === state.step) + 1) % STEPS.length][0];
      render();
    }, 3600);
  }
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
