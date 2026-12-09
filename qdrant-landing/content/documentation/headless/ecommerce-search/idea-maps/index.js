/*
 * idea-maps island for the e-commerce search tutorial ("The idea" section).
 *
 * Three small, independent maps of Amsterdam, one per concept the tutorial uses:
 * (1) a geo filter removes every offer outside a radius, (2) score boosting keeps
 * the eligible offers and reorders them with a free-returns bonus and a proximity
 * bonus, and (3) a decay function turns distance into a bonus that fades
 * smoothly. Every map has its own shopper pin (drag it, or focus the map and use
 * the arrow keys) and its own controls, and changing one map never changes
 * another. The decay map animates its scale until the reader touches it.
 *
 * Real data: product names and the similarity to the query "writing desk"
 * (BGE small English v1.5), from static/articles_data/ecommerce-search/wands-418.json.
 * Simulated, as in the tutorial: stock, free returns, and, here, the pickup
 * locations, placed deterministically around Amsterdam. The basemap is
 * OpenStreetMap data from amsterdam-basemap.json. (c) OpenStreetMap contributors, ODbL.
 *
 * Boost map: score = similarity + w_returns * free_returns + w_geo * decay(distance),
 * with the tutorial defaults 0.08 and 0.15 and the Gaussian decay of the
 * tutorial (scale 5 km, midpoint 0.5).
 *
 * Styles read the --im-* tokens of the immersive layout.
 */

const DATA_URL = '/articles_data/ecommerce-search/wands-418.json';
const MAP_URL = '/articles_data/ecommerce-search/amsterdam-basemap.json';
const NS = 'http://www.w3.org/2000/svg';
const VIEW = 20; // half width and height of each map in km
const RADIUS = 15;
const SCALE = 5;
const SHOWN = 44;
const RETURNS_W = 0.08;
const GEO_W = 0.15;

const decayAt = (km, scale = 5) => Math.exp(Math.log(0.5) * (km / scale) ** 2);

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
  const limit = VIEW - 2;

  // One slider row: label, range input, and a live value.
  function slider(label, min, max, step, value, aria) {
    const input = html('input', { class: 'eci-range', type: 'range', min: String(min), max: String(max), step: String(step), value: String(value), 'aria-label': aria });
    const out = html('span', { class: 'eci-val' });
    const row = html('label', { class: 'eci-sl' }, html('span', { class: 'eci-sl-l', text: label }), input, out);
    return { row, input, out };
  }

  function panel(kind, tag, title, caption, label) {
    const box = html('section', { class: 'eci-panel', 'aria-label': label });
    const head = html('header', { class: 'eci-head' }, html('span', { class: 'eci-tag', text: tag }), html('h3', { class: 'eci-title', text: title }));
    const mapBox = html('div', { class: 'eci-map' });
    const svg = el('svg', { class: 'eci-svg', role: 'application', tabindex: '0', 'aria-label': label }, null);
    mapBox.append(svg);
    const defs = el('defs', {}, svg);
    const grad = el('radialGradient', { id: `eci-decay-${kind}` }, defs);
    const stops = [];
    for (let k = 0; k <= 10; k++) stops.push(el('stop', { offset: `${k * 10}%`, 'stop-color': 'var(--im-sky)', 'stop-opacity': '0' }, grad));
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
    box.append(head, mapBox, html('p', { class: 'eci-caption', text: caption }));
    const extra = html('div', { class: 'eci-extra' });
    box.append(extra);
    grid.append(box);
    // Every map keeps its own pin and its own settings.
    const p = { kind, svg, land, scaleG, zone, heat, stops, dots, rankLayer, pinG, credit, extra, W: 360, ppk: 360 / (2 * VIEW), pin: { x: 0, y: 0 } };
    panels.push(p);
    return p;
  }

  const A = panel('filter', 'Geo filter', 'The Radius Removes Offers', 'Drag the pin or the slider. Offers outside the radius are removed, however well their product matches the query.', 'Map with an adjustable radius that keeps nearby offers and removes the others');
  const B = panel('boost', 'Score boosting', 'Bonuses Reorder What Is Left', 'Drag the pin or the sliders. A free-returns bonus and a proximity bonus raise nearer offers, so they move up and none are removed.', 'Map where free returns and proximity reorder the offers inside a 15-kilometer radius');
  const C = panel('decay', 'Decay function', 'Distance Becomes a Fading Bonus', 'Drag the pin or the slider. The Gaussian decay gives the full bonus at the pin and half at the scale distance, so the bonus fades smoothly instead of ending at a cutoff.', 'Map where a decay function turns distance into a bonus');

  const sA = slider('Radius', 3, 30, 1, RADIUS, 'Pickup radius in kilometers');
  const aInfo = html('span', { class: 'eci-info' });
  A.extra.append(sA.row, aInfo);
  A.radius = RADIUS;
  const sBr = slider('Free returns', 0, 0.3, 0.01, 0.08, 'Free-returns weight');
  const sBg = slider('Proximity', 0, 0.5, 0.01, 0.15, 'Proximity weight');
  B.extra.append(sBr.row, sBg.row);
  B.wr = 0.08;
  B.wg = 0.15;
  const sC = slider('Scale', 1, 15, 0.5, SCALE, 'Decay scale in kilometers');
  const cInfo = html('span', { class: 'eci-info' });
  C.extra.append(sC.row, cInfo);
  C.scale = SCALE;
  for (const p of panels) p.extra.setAttribute('aria-live', 'polite');

  const dist = (p, o) => Math.hypot(o.x - p.pin.x, o.y - p.pin.y);
  const X = (p, x) => p.W / 2 + x * p.ppk;
  const Y = (p, y) => p.W / 2 - y * p.ppk;

  function size(p) {
    const W = Math.max(240, Math.round(p.svg.getBoundingClientRect().width) || 360);
    p.W = W;
    p.ppk = W / (2 * VIEW);
    p.svg.setAttribute('viewBox', `0 0 ${W} ${W}`);
    p.svg.style.height = `${W}px`;
    p.land.setAttribute('width', W);
    p.land.setAttribute('height', W);
    p.scaleG.setAttribute('transform', `translate(${W / 2} ${W / 2}) scale(${p.ppk} ${-p.ppk})`);
    p.credit.setAttribute('x', W - 6);
    p.credit.setAttribute('y', W - 6);
    p.pinG.setAttribute('transform', `translate(${X(p, p.pin.x)} ${Y(p, p.pin.y)})`);
  }

  function place(p, k, r, cls) {
    const dot = p.dots[k];
    dot.setAttribute('cx', X(p, items[k].x));
    dot.setAttribute('cy', Y(p, items[k].y));
    dot.setAttribute('r', r);
    dot.setAttribute('class', `eci-dot ${cls}`);
  }

  const circle = (c, p, radiusKm) => {
    c.setAttribute('cx', X(p, p.pin.x));
    c.setAttribute('cy', Y(p, p.pin.y));
    c.setAttribute('r', radiusKm * p.ppk);
  };

  // A radial heat of the decay, with the given scale, out to where it has faded.
  function setHeat(p, scale) {
    const reach = 2.4 * scale;
    p.stops.forEach((stop, k) => stop.setAttribute('stop-opacity', (decayAt((k / 10) * reach, scale) * 0.42).toFixed(3)));
    circle(p.heat, p, reach);
  }

  function renderA() {
    size(A);
    circle(A.zone, A, A.radius);
    A.heat.setAttribute('r', 0);
    A.rankLayer.replaceChildren();
    let n = 0;
    items.forEach((o, k) => {
      const ok = dist(A, o) <= A.radius;
      if (ok) n++;
      place(A, k, 4.5, ok ? (o.ret ? 'is-ret' : '') : 'is-off');
    });
    // The best text match is ringed: red when the filter removes it, teal when it stays.
    const best = items[0];
    el('circle', { class: `eci-best${dist(A, best) > A.radius ? '' : ' is-kept'}`, cx: X(A, best.x), cy: Y(A, best.y), r: 9 }, A.rankLayer);
    sA.out.textContent = `${A.radius} km`;
    sA.input.value = String(A.radius);
    sA.input.setAttribute('aria-valuetext', `${A.radius} kilometers`);
    aInfo.textContent = `${n} of ${items.length} offers eligible`;
  }

  function renderB() {
    size(B);
    circle(B.zone, B, RADIUS);
    setHeat(B, SCALE);
    B.heat.setAttribute('r', RADIUS * B.ppk);
    const scored = items
      .map((o, k) => ({ o, k, score: o.sim + B.wr * o.ret + B.wg * decayAt(dist(B, o)) }))
      .filter((s) => dist(B, s.o) <= RADIUS)
      .sort((a, b) => b.score - a.score);
    items.forEach((o, k) => place(B, k, 3, 'is-off'));
    B.rankLayer.replaceChildren();
    sBr.out.textContent = B.wr.toFixed(2);
    sBg.out.textContent = B.wg.toFixed(2);
    if (!scored.length) {
      B.svg.setAttribute('aria-label', 'Map with no eligible offers inside the radius');
      return;
    }
    const lo = Math.min(...scored.map((s) => s.score));
    const hi = Math.max(...scored.map((s) => s.score));
    scored.forEach((s) => place(B, s.k, 3.2 + (6.5 * (s.score - lo)) / (hi - lo || 1), s.o.ret ? 'is-ret' : ''));
    // Rank badges sit above their offers and are pushed apart where offers crowd together.
    const badges = scored.slice(0, 3).map((s) => ({ s, x: X(B, s.o.x), y: Y(B, s.o.y) - 18 }));
    for (let it = 0; it < 30; it++)
      for (let i = 0; i < badges.length; i++)
        for (let j = i + 1; j < badges.length; j++) {
          const dx = badges[j].x - badges[i].x;
          const dy = badges[j].y - badges[i].y;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d < 24) {
            const push = (24 - d) / 2;
            badges[i].x -= (dx / d) * push;
            badges[i].y -= (dy / d) * push;
            badges[j].x += (dx / d) * push;
            badges[j].y += (dy / d) * push;
          }
        }
    badges.forEach((b, i) => {
      el('line', { class: 'eci-leader', x1: b.x, y1: b.y, x2: X(B, b.s.o.x), y2: Y(B, b.s.o.y) }, B.rankLayer);
      const g = el('g', { class: 'eci-rank', transform: `translate(${b.x} ${b.y})` }, B.rankLayer);
      el('circle', { r: 9.5 }, g);
      el('text', { 'text-anchor': 'middle', y: 4 }, g).textContent = String(i + 1);
    });
    B.svg.setAttribute('aria-label', `Map where the top three offers are ${scored.slice(0, 3).map((s) => s.o.name).join(', ')}`);
  }

  function renderC() {
    size(C);
    setHeat(C, C.scale);
    circle(C.zone, C, C.scale);
    items.forEach((o, k) => place(C, k, 2.5 + 7.5 * decayAt(dist(C, o), C.scale), o.ret ? 'is-ret' : ''));
    sC.out.textContent = `${C.scale.toFixed(1)} km`;
    sC.input.value = String(C.scale);
    sC.input.setAttribute('aria-valuetext', `${C.scale.toFixed(1)} kilometers`);
    cInfo.textContent = `Half the bonus at ${C.scale.toFixed(1)} km, a tenth at ${(C.scale * Math.sqrt(Math.log(0.1) / Math.log(0.5))).toFixed(1)} km`;
  }

  const renderers = new Map([[A, renderA], [B, renderB], [C, renderC]]);
  const renderAll = () => renderers.forEach((fn) => fn());
  renderAll();

  // Each map takes its own pin drag and its own arrow keys.
  const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing = motion;
  let raf = 0;
  let t0 = 0;
  function stop() {
    playing = false;
    cancelAnimationFrame(raf);
  }
  for (const p of panels) {
    let dragging = false;
    const setPin = (x, y) => {
      p.pin.x = Math.max(-limit, Math.min(limit, x));
      p.pin.y = Math.max(-limit, Math.min(limit, y));
      renderers.get(p)();
    };
    const at = (event) => {
      const box = p.svg.getBoundingClientRect();
      setPin((((event.clientX - box.left) / box.width) * p.W - p.W / 2) / p.ppk, (p.W / 2 - ((event.clientY - box.top) / box.height) * p.W) / p.ppk);
    };
    p.svg.addEventListener('pointerdown', (event) => {
      if (p === C) stop();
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
      if (p === C) stop();
      setPin(p.pin.x + d[0], p.pin.y + d[1]);
    });
  }
  sA.input.addEventListener('input', () => {
    A.radius = Number(sA.input.value);
    renderA();
  });
  sBr.input.addEventListener('input', () => {
    B.wr = Number(sBr.input.value);
    renderB();
  });
  sBg.input.addEventListener('input', () => {
    B.wg = Number(sBg.input.value);
    renderB();
  });
  sC.input.addEventListener('input', () => {
    stop();
    C.scale = Number(sC.input.value);
    renderC();
  });

  // The decay scale breathes until the reader takes over; reduced motion keeps it still.
  const frame = (t) => {
    if (!playing) return;
    if (!t0) t0 = t;
    C.scale = Math.round((6.5 + 3.5 * Math.sin(((t - t0) / 8000) * 2 * Math.PI - Math.PI / 2 + 0.6)) * 2) / 2;
    renderC();
    raf = requestAnimationFrame(frame);
  };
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
