/*
 * idea-maps island for the e-commerce search tutorial ("The idea" section).
 *
 * Three small maps of Amsterdam show the core idea of each tool on the same
 * offers: (1) a geo filter removes every offer outside the radius, (2) score
 * boosting keeps the eligible offers and moves nearer ones up with a decay, and
 * (3) changing the radius changes which offers are eligible at all. The third
 * map has a slider, and it animates the radius until the reader touches it.
 * The shopper pin is shared by the three maps: drag it on any map, or focus a
 * map and use the arrow keys, and all three recompute.
 *
 * Real data: product names and the similarity to the query "writing desk"
 * (BGE small English v1.5), from static/articles_data/ecommerce-search/wands-418.json.
 * Simulated, as in the tutorial: stock, free returns, and, here, the pickup
 * locations, placed deterministically around Amsterdam. The basemap is
 * OpenStreetMap data from amsterdam-basemap.json. (c) OpenStreetMap contributors, ODbL.
 *
 * score = similarity + 0.08 * free_returns + 0.15 * decay(distance), with the
 * Gaussian decay of the tutorial (scale 5 km, midpoint 0.5).
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const MAP_URL = '/articles_data/ecommerce-search/amsterdam-basemap.json';
const NS = 'http://www.w3.org/2000/svg';
const VIEW = 20; // half width and height of each map in km
const RADIUS = 15;
const SHOWN = 44;
const RETURNS_W = 0.08;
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
    console.error('idea-maps:', error);
    return;
  }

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

  // The most similar in-stock products at simulated pickup points around Amsterdam.
  const pool = [];
  for (let i = 0; i < data.id.length; i++) if ((data.flags[i] & 1) === 1) pool.push({ id: data.id[i], name: data.name[i], sim: data.sim[i], ret: (data.flags[i] >> 1) & 1 });
  pool.sort((a, b) => b.sim - a.sim);
  const items = pool.slice(0, SHOWN);
  items.forEach((p, k) => {
    const r = rng(p.id + 11);
    let x = 0;
    let y = 0;
    if (k === 0) [x, y] = nearestLand(-16.5, -8);
    else if (k === 1) [x, y] = nearestLand(5.5, 4.5);
    else {
      for (let tries = 0; tries < 60; tries++) {
        const a = r() * 2 * Math.PI;
        const d = (VIEW - 1.2) * r() ** 0.8;
        x = Math.cos(a) * d;
        y = Math.sin(a) * d;
        if (onLand(x, y)) break;
      }
    }
    p.x = x;
    p.y = y;
    if (k === 1) p.ret = 0;
  });

  node.classList.add('eci');
  node.replaceChildren();
  const grid = html('div', { class: 'eci-grid' });
  node.append(grid);

  const km = (v) => (v / 100).toFixed(2);
  const polyPath = (polys) => polys.map((rs) => rs.map((r) => 'M' + r.map((v, i) => (i % 2 ? ',' : i ? 'L' : '') + km(v)).join('') + 'Z').join('')).join('');
  const linePath = (lines) => lines.map((r) => 'M' + r.map((v, i) => (i % 2 ? ',' : i ? 'L' : '') + km(v)).join('')).join('');
  const paths = {
    urban: polyPath(base.urban),
    park: polyPath(base.park),
    water: polyPath(base.water),
    river: linePath(base.river),
    r2: linePath(base.road.secondary),
    r1: linePath(base.road.primary.concat(base.road.trunk)),
    r0: linePath(base.road.motorway),
  };

  const panels = [];
  const pin = { x: 0, y: 0 };
  const dist = (p) => Math.hypot(p.x - pin.x, p.y - pin.y);

  function panel(kind, tag, title, caption, label) {
    const box = html('section', { class: 'eci-panel', 'aria-label': label });
    const head = html('header', { class: 'eci-head' }, html('span', { class: 'eci-tag', text: tag }), html('h3', { class: 'eci-title', text: title }));
    const mapBox = html('div', { class: 'eci-map' });
    const svg = el('svg', { class: 'eci-svg', role: 'application', tabindex: '0', 'aria-label': label }, null);
    mapBox.append(svg);
    const defs = el('defs', {}, svg);
    const grad = el('radialGradient', { id: `eci-decay-${kind}` }, defs);
    for (let k = 0; k <= 10; k++) el('stop', { offset: `${k * 10}%`, 'stop-color': 'var(--im-sky)', 'stop-opacity': (decay((k / 10) * RADIUS) * 0.42).toFixed(3) }, grad);
    const land = el('rect', { class: 'eci-land' }, svg);
    const scaleG = el('g', {}, svg);
    const inner = el('g', {}, scaleG);
    el('path', { class: 'eci-urban', 'fill-rule': 'evenodd', d: paths.urban }, inner);
    el('path', { class: 'eci-park', 'fill-rule': 'evenodd', d: paths.park }, inner);
    el('path', { class: 'eci-water', 'fill-rule': 'evenodd', d: paths.water }, inner);
    el('path', { class: 'eci-river', d: paths.river }, inner);
    el('path', { class: 'eci-road eci-road-2', d: paths.r2 }, inner);
    el('path', { class: 'eci-road eci-road-1', d: paths.r1 }, inner);
    el('path', { class: 'eci-road eci-road-0', d: paths.r0 }, inner);
    const credit = el('text', { class: 'eci-credit', 'text-anchor': 'end' }, svg);
    credit.textContent = '© OpenStreetMap contributors';
    const zone = el('circle', { class: 'eci-zone' }, svg);
    const heat = el('circle', { class: 'eci-heat', fill: `url(#eci-decay-${kind})` }, svg);
    const dotLayer = el('g', {}, svg);
    const dots = items.map((p) => {
      const c = el('circle', { class: 'eci-dot' }, dotLayer);
      el('title', {}, c).textContent = `${p.name}: similarity ${p.sim.toFixed(3)}${p.ret ? ', free returns' : ''}`;
      return c;
    });
    const rankLayer = el('g', {}, svg);
    const pinG = el('g', { class: 'eci-pin' }, svg);
    el('circle', { r: 9, class: 'eci-pin-ring' }, pinG);
    el('circle', { r: 3.5, class: 'eci-pin-dot' }, pinG);
    box.append(head, mapBox);
    const p = { kind, box, mapBox, svg, land, scaleG, zone, heat, dots, rankLayer, pinG, credit, W: 360 };
    const cap = html('p', { class: 'eci-caption', text: caption });
    box.append(cap);
    p.extra = html('div', { class: 'eci-extra' });
    box.append(p.extra);
    grid.append(box);
    panels.push(p);
    return p;
  }

  const A = panel('filter', 'Geo filter', 'The Radius Removes Offers', 'Drag the pin. Offers outside the radius are removed, however well their product matches the query.', 'Map with a 15-kilometer radius that keeps nearby offers and removes the others');
  const B = panel('boost', 'Score boosting', 'Bonuses Reorder What Is Left', 'Drag the pin. Inside the radius, free returns and a closer pickup point add a bonus, so nearer offers move up and none are removed.', 'Map where nearby offers with free returns rank first');
  const C = panel('radius', 'Radius change', 'The Radius Sets the Candidates', 'A wider radius admits more offers and a narrower one admits fewer, so it changes which products can win. Drag the pin or the slider.', 'Map with an adjustable pickup radius');

  const slider = html('input', { class: 'eci-range', type: 'range', min: '3', max: '30', step: '1', value: String(RADIUS), 'aria-label': 'Pickup radius in kilometers' });
  const count = html('span', { class: 'eci-count' });
  C.extra.append(html('label', { class: 'eci-sl' }, html('span', { class: 'eci-sl-l', text: 'Radius' }), slider, count));
  C.extra.setAttribute('aria-live', 'polite');
  let radiusC = RADIUS;

  function size(p) {
    const W = Math.max(240, Math.round(p.svg.getBoundingClientRect().width) || 360);
    p.W = W;
    const ppk = W / (2 * VIEW);
    p.ppk = ppk;
    p.svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
    p.svg.style.height = `${W}px`;
    p.land.setAttribute('width', W);
    p.land.setAttribute('height', W);
    p.scaleG.setAttribute('transform', `translate(${W / 2} ${W / 2}) scale(${ppk} ${-ppk})`);
    p.credit.setAttribute('x', W - 6);
    p.credit.setAttribute('y', W - 6);
    p.pinG.setAttribute('transform', `translate(${W / 2 + pin.x * ppk} ${W / 2 - pin.y * ppk})`);
  }
  const X = (p, x) => p.W / 2 + x * p.ppk;
  const Y = (p, y) => p.W / 2 - y * p.ppk;

  function place(p, k, d, cls) {
    const dot = p.dots[k];
    dot.setAttribute('cx', X(p, items[k].x));
    dot.setAttribute('cy', Y(p, items[k].y));
    dot.setAttribute('r', d);
    dot.setAttribute('class', `eci-dot ${cls}`);
  }

  function renderA() {
    size(A);
    A.zone.setAttribute('cx', X(A, pin.x));
    A.zone.setAttribute('cy', Y(A, pin.y));
    A.zone.setAttribute('r', RADIUS * A.ppk);
    A.heat.setAttribute('r', 0);
    A.rankLayer.replaceChildren();
    items.forEach((p, k) => {
      const out = dist(p) > RADIUS;
      place(A, k, 4.5, out ? 'is-off' : p.ret ? 'is-ret' : '');
    });
    // The best match sits outside the radius, so the filter has something to drop.
    const best = items[0];
    el('circle', { class: `eci-best${dist(best) > RADIUS ? '' : ' is-kept'}`, cx: X(A, best.x), cy: Y(A, best.y), r: 9 }, A.rankLayer);
  }

  function renderB() {
    size(B);
    B.zone.setAttribute('cx', X(B, pin.x));
    B.zone.setAttribute('cy', Y(B, pin.y));
    B.zone.setAttribute('r', RADIUS * B.ppk);
    B.heat.setAttribute('cx', X(B, pin.x));
    B.heat.setAttribute('cy', Y(B, pin.y));
    B.heat.setAttribute('r', RADIUS * B.ppk);
    const scored = items
      .map((p, k) => ({ p, k, score: p.sim + RETURNS_W * p.ret + GEO_W * decay(dist(p)) }))
      .filter((s) => dist(s.p) <= RADIUS)
      .sort((a, b) => b.score - a.score);
    if (!scored.length) {
      items.forEach((p, k) => place(B, k, 3, 'is-off'));
      B.rankLayer.replaceChildren();
      B.svg.setAttribute('aria-label', 'Map with no eligible offers inside the radius');
      return;
    }
    const lo = Math.min(...scored.map((s) => s.score));
    const hi = Math.max(...scored.map((s) => s.score));
    items.forEach((p, k) => place(B, k, 3, 'is-off'));
    scored.forEach((s) => place(B, s.k, 3.2 + (6.5 * (s.score - lo)) / (hi - lo || 1), s.p.ret ? 'is-ret' : ''));
    B.rankLayer.replaceChildren();
    // Rank badges sit above their offers and are pushed apart where offers crowd together.
    const badges = scored.slice(0, 3).map((s) => ({ s, x: X(B, s.p.x), y: Y(B, s.p.y) - 18 }));
    for (let it = 0; it < 30; it++)
      for (let i = 0; i < badges.length; i++)
        for (let j = i + 1; j < badges.length; j++) {
          const dx = badges[j].x - badges[i].x;
          const dy = badges[j].y - badges[i].y;
          const dist = Math.hypot(dx, dy) || 0.01;
          if (dist < 24) {
            const push = (24 - dist) / 2;
            badges[i].x -= (dx / dist) * push;
            badges[i].y -= (dy / dist) * push;
            badges[j].x += (dx / dist) * push;
            badges[j].y += (dy / dist) * push;
          }
        }
    badges.forEach((b, i) => {
      el('line', { class: 'eci-leader', x1: b.x, y1: b.y, x2: X(B, b.s.p.x), y2: Y(B, b.s.p.y) }, B.rankLayer);
      const g = el('g', { class: 'eci-rank', transform: `translate(${b.x} ${b.y})` }, B.rankLayer);
      el('circle', { r: 9.5 }, g);
      el('text', { 'text-anchor': 'middle', y: 4 }, g).textContent = String(i + 1);
    });
    B.svg.setAttribute('aria-label', `Map where the top three offers are ${scored.slice(0, 3).map((s) => s.p.name).join(', ')}`);
  }

  function renderC() {
    size(C);
    C.zone.setAttribute('cx', X(C, pin.x));
    C.zone.setAttribute('cy', Y(C, pin.y));
    C.zone.setAttribute('r', Math.round(radiusC) * C.ppk);
    C.heat.setAttribute('r', 0);
    let n = 0;
    const rr = Math.round(radiusC);
    items.forEach((p, k) => {
      const ok = dist(p) <= rr;
      if (ok) n++;
      place(C, k, 4.5, ok ? (p.ret ? 'is-ret' : '') : 'is-off');
    });
    count.textContent = `${rr} km, ${n} of ${items.length} eligible`;
    slider.value = String(rr);
    slider.setAttribute('aria-valuetext', `${rr} kilometers, ${n} offers eligible`);
  }

  function renderAll() {
    renderA();
    renderB();
    renderC();
  }
  renderAll();

  // Drag the pin on any map, or use the arrow keys on a focused map.
  const limit = VIEW - 2;
  const setPin = (x, y) => {
    pin.x = Math.max(-limit, Math.min(limit, x));
    pin.y = Math.max(-limit, Math.min(limit, y));
    renderAll();
  };
  for (const p of panels) {
    let dragging = false;
    const at = (event) => {
      const box = p.svg.getBoundingClientRect();
      setPin((((event.clientX - box.left) / box.width) * p.W - p.W / 2) / p.ppk, (p.W / 2 - ((event.clientY - box.top) / box.height) * p.W) / p.ppk);
    };
    p.svg.addEventListener('pointerdown', (event) => {
      stop();
      dragging = true;
      p.svg.setPointerCapture(event.pointerId);
      at(event);
    });
    p.svg.addEventListener('pointermove', (event) => {
      if (dragging) at(event);
    });
    p.svg.addEventListener('pointerup', () => {
      dragging = false;
    });
    p.svg.addEventListener('keydown', (event) => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
      if (!d) return;
      event.preventDefault();
      stop();
      setPin(pin.x + d[0], pin.y + d[1]);
    });
  }

  // The radius map breathes until the reader takes over; reduced motion keeps it still.
  const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing = motion;
  let raf = 0;
  let t0 = 0;
  function stop() {
    playing = false;
    cancelAnimationFrame(raf);
  }
  const frame = (t) => {
    if (!playing) return;
    if (!t0) t0 = t;
    radiusC = 16.5 + 12.5 * Math.sin(((t - t0) / 9000) * 2 * Math.PI - Math.PI / 2 + 0.8);
    renderC();
    raf = requestAnimationFrame(frame);
  };

  slider.addEventListener('input', () => {
    stop();
    radiusC = Number(slider.value);
    renderC();
  });
  if (motion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting && playing && !raf) raf = requestAnimationFrame(frame);
        else if (!e.isIntersecting) {
          cancelAnimationFrame(raf);
          raf = 0;
          t0 = 0;
        }
      }
    });
    io.observe(node);
  } else playing = false;

  let w = 0;
  new ResizeObserver(() => {
    const nw = Math.round(A.svg.getBoundingClientRect().width);
    if (nw && nw !== w) {
      w = nw;
      renderAll();
    }
  }).observe(grid);
}
