/*
 * boost-size island for the agentic product search guide.
 * 7. Boost size: the boosts sized for RRF scores swamp the narrow spread of photo similarities; rescaled, they only nudge.
 * Values are invented for the example unless the guide states them.
 */
const SYMBOLS = '<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 6V2H8"/><path d="m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"/><path d="M2 12h2"/><path d="M9 11v2"/><path d="M15 11v2"/><path d="M20 12h2"/></symbol><symbol id="i-store" viewBox="0 0 24 24"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></symbol><symbol id="i-doc" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol><symbol id="i-scale" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></symbol><symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol><symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol><symbol id="i-cart" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></symbol><symbol id="i-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol><symbol id="i-package" viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></symbol>';
const PHONE = 560; // narrower hosts get the phone layout
let count = 0;

export function mount(node) {
  let phone = null, observers = [];
  const render = () => {
  phone = node.clientWidth > 0 && node.clientWidth < PHONE;
  const U = `boost-size-${++count}-`;
  const NS = 'http://www.w3.org/2000/svg';
  const isPhone = () => phone;
  observers.forEach((o) => o.disconnect());
  observers = [];
  const IO = (cb, opt) => { const o = new IntersectionObserver(cb, opt); observers.push(o); return o; };
  const IMG = new Proxy({}, { get: (_, k) => `/docs/ecommerce-search/products/${String(k)}.jpg` });
  node.classList.add('u-fig');
  node.innerHTML = `<div class="qi-fig"><svg class="qi-svg" viewBox="0 0 720 262" role="img" aria-label="Five candidate products ranked by photo similarity plus an in-stock boost and a popularity boost. With the boosts sized for RRF scores, the boosts outweigh the narrow spread of photo similarities and two popular, in-stock but irrelevant products reach the four places the agent sees. With the boosts rescaled to the photo similarity spread, they only nudge the order, and three of the four places hold relevant products."><defs>${SYMBOLS.replace(/id="/g, `id="${U}`)}<marker id="${U}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--u-line)"/></marker></defs></svg><p class="u-sr" aria-live="polite"></p></div>`;
  const fig = node.querySelector('.qi-fig');
  const svg = fig.querySelector('svg');
  const live = fig.querySelector('.u-sr');
  const say = (t) => { live.textContent = t; };
  function el(p, n, a = {}, t) {
    const e = document.createElementNS(NS, n);
    for (const k in a) e.setAttribute(k, a[k]);
    if (t != null) e.textContent = t;
    if (p) p.appendChild(e);
    return e;
  }
  const icon = (p, id, x, y, s, c) => el(p, 'use', { href: `#${U}i-${id}`, x, y, width: s, height: s, class: 'ico', stroke: c });
  const arrow = (p, d, extra = {}) => el(p, 'path', { d, class: 'ar', 'marker-end': `url(#${U}ah)`, ...extra });
  const txt = (p, x, y, t, cls = 'sm', anchor = 'start', style = '') => el(p, 'text', { x, y, class: 'u-' + cls, 'text-anchor': anchor, style }, t);
  function photo(p, k, x, y, s) {
    el(p, 'rect', { x, y, width: s, height: s, rx: 6, fill: '#fff' });
    el(p, 'image', { href: IMG[k], x, y, width: s, height: s });
  }
  const mark = (p, ok, x, y, s) => icon(p, ok ? 'check' : 'x', x, y, s, ok ? 'var(--u-tick)' : 'var(--u-cross)');
  const slot = (p, x, y, s) => el(p, 'rect', { x, y, width: s, height: s, rx: 6, fill: 'none', stroke: 'var(--u-line)', 'stroke-dasharray': '5 4' });
  const EASE = 'cubic-bezier(.4,0,.2,1)';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const move = (e, x, y = 0) => { e.style.transform = `translate(${x}px,${y}px)`; };
  function controls() {
    const d = document.createElement('div');
    d.className = 'qi-controls';
    fig.insertBefore(d, svg);
    return d;
  }
  function chip(ctl, label, pressed, on) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'qi-chip';
    if (pressed !== null) b.setAttribute('aria-pressed', pressed);
    b.innerHTML = label;
    b.onclick = on;
    ctl.appendChild(b);
    return b;
  }
  const toggleLabel = (t) => `<span class="qi-switch__track"><span class="qi-switch__knob"></span></span>${t}`;
  function slider(ctl, label, min, max, step, value, fmt, on, ticks = []) {
    const w = document.createElement('label');
    w.className = 'u-range';
    const id = U + 'dl';
    w.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" list="${id}"><datalist id="${id}">${ticks.map((t) => `<option value="${t}"></option>`).join('')}</datalist><output></output>`;
    const inp = w.querySelector('input'), out = w.querySelector('output');
    const upd = () => { out.textContent = fmt(+inp.value); on(+inp.value); };
    inp.oninput = upd;
    ctl.appendChild(w);
    upd();
    return inp;
  }
  function timeline(svg, steps, ctlParent) {
    function play() {
      for (const [e, from] of steps) { e.style.transition = 'none'; Object.assign(e.style, from); }
      svg.getBoundingClientRect();
      for (const [e, , to, dur, delay] of steps) {
        e.style.transition = still ? 'none' : `all ${dur}s ${EASE} ${delay}s`;
        Object.assign(e.style, to);
      }
    }
    chip(ctlParent || controls(), '↻ replay', null, play);
    for (const [e, from] of steps) Object.assign(e.style, from);
    IO((es, o) => { if (es[0].isIntersecting) { play(); o.disconnect(); } }, { threshold: 0.6 }).observe(svg);
  }


    const PH = isPhone(svg);
    const G = PH ? { w: 400, px: 10, mx: 56, ix: 82, b0: 108, b1: 392 } : { w: 720, px: 40, mx: 92, ix: 122, b0: 160, b1: 700 };
    const RH = 48, Y0 = 14, H = Y0 + 5 * RH + 8;
    svg.setAttribute('viewBox', `0 0 ${G.w} ${H}`);
    // [photo, similarity, in stock, popularity 0..1, relevant]
    const P = [['p4-1', 0.30, 0, 0.2, 1], ['p4-0', 0.29, 1, 0.1, 1], ['p4-2', 0.28, 0, 0.3, 1], ['t1', 0.26, 1, 1.0, 0], ['t2', 0.25, 1, 0.85, 0]];
    const W = { old: [0.01, 0.05], tuned: [0.01 * 0.114, 0.05 * 0.114] }; // [in stock, popularity]
    const LO = 0.235, HI = 0.325, SC = (G.b1 - G.b0) / (HI - LO);
    function tween(e, to, ms) {
      const from = {}; for (const k in to) from[k] = +e.getAttribute(k);
      if (still) { for (const k in to) e.setAttribute(k, to[k]); return; }
      const t0 = performance.now(), f = (t) => {
        let p = Math.min(1, (t - t0) / ms); p = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
        for (const k in to) e.setAttribute(k, from[k] + (to[k] - from[k]) * p);
        if (p < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    }
    el(svg, 'rect', { x: G.px - 8, y: Y0 - 8, width: G.w - G.px + 6 - (PH ? 0 : 6), height: 4 * RH + 2, rx: 8, fill: 'none', stroke: 'var(--u-hot)', 'stroke-width': 1.5 });
    const rows = P.map(([k, sim, stock, pop, rel], i) => {
      const g = el(svg, 'g', { style: `transition:transform .8s ${EASE}, opacity .4s` });
      photo(g, k, G.px, Y0, 40);
      mark(g, rel, G.mx, Y0 + 9, 22);
      el(icon(g, 'package', G.ix, Y0 + 10, 20, stock ? 'var(--u-boost)' : 'var(--u-muted)'), 'title', {}, stock ? 'in stock' : 'out of stock');
      if (!stock) g.lastChild.style.opacity = 0.4;
      const cy = Y0 + 20;
      // zigzag: the bar starts above zero, so it shows only the spread
      el(g, 'path', { d: `M ${G.b0 - 6} ${cy - 7} l 4 4 l -4 3 l 4 4`, fill: 'none', stroke: 'var(--u-line)', 'stroke-width': 1.2 });
      const simW = (sim - LO) * SC;
      el(g, 'rect', { x: G.b0, y: cy - 6, width: simW, height: 12, rx: 2, fill: 'var(--u-photo)' });
      const sb = el(g, 'rect', { x: G.b0 + simW, y: cy - 6, width: 0, height: 12, fill: 'var(--u-boost)', stroke: 'var(--u-bg)', 'stroke-width': 1 });
      const pb = el(g, 'rect', { x: G.b0 + simW, y: cy - 6, width: 0, height: 12, fill: 'var(--u-boost)', 'fill-opacity': 0.5, stroke: 'var(--u-bg)', 'stroke-width': 1 });
      return { g, sim, stock, pop, rel, simW, sb, pb };
    });
    function set(tuned) {
      const [ws, wp] = tuned ? W.tuned : W.old;
      rows.forEach((r) => {
        const s = r.stock * ws * SC, p = r.pop * wp * SC;
        tween(r.sb, { width: s }, 700);
        tween(r.pb, { x: G.b0 + r.simW + s, width: p }, 700);
        r.total = r.sim + r.stock * ws + r.pop * wp;
      });
      rows.slice().sort((a, b) => b.total - a.total).forEach((r, i) => {
        r.g.style.transform = `translate(0px,${i * RH}px)`;
        r.g.style.opacity = i < 4 ? 1 : 0.35;
      });
      const top = rows.slice().sort((a, b) => b.total - a.total).slice(0, 4).filter((r) => r.rel).length;
      say(`${tuned ? 'Rescaled boosts' : 'Boosts sized for RRF scores'}: ${top} of the 4 products the agent sees are relevant`);
    }
    const ctl = controls();
    const b = chip(ctl, toggleLabel('rescaled'), false, () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); set(v); });
    set(false);
  };
  render();
  new ResizeObserver(() => {
    const w = node.clientWidth;
    if (w > 0 && (w < PHONE) !== phone) render();
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
