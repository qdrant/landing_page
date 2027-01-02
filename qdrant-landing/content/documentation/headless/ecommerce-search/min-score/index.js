/*
 * min-score island for the agentic product search guide.
 * 8. Minimum score before sorting by price: drag the line; the shelf refills with the cheapest products above it.
 * Values are invented for the example unless the guide states them.
 */
const SYMBOLS = '<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 6V2H8"/><path d="m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"/><path d="M2 12h2"/><path d="M9 11v2"/><path d="M15 11v2"/><path d="M20 12h2"/></symbol><symbol id="i-store" viewBox="0 0 24 24"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></symbol><symbol id="i-doc" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol><symbol id="i-scale" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></symbol><symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol><symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol><symbol id="i-cart" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></symbol><symbol id="i-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol><symbol id="i-package" viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></symbol>';
const PHONE = 560; // narrower hosts get the phone layout
let count = 0;

export function mount(node) {
  let phone = null, observers = [];
  const render = () => {
  phone = node.clientWidth > 0 && node.clientWidth < PHONE;
  const U = `min-score-${++count}-`;
  const NS = 'http://www.w3.org/2000/svg';
  const isPhone = () => phone;
  observers.forEach((o) => o.disconnect());
  observers = [];
  const IO = (cb, opt) => { const o = new IntersectionObserver(cb, opt); observers.push(o); return o; };
  const IMG = new Proxy({}, { get: (_, k) => `/docs/ecommerce-search/products/${String(k)}.jpg` });
  node.classList.add('u-fig');
  node.innerHTML = `<div class="qi-fig"><svg class="qi-svg" viewBox="0 0 720 258" role="img" aria-label="Products plotted by price and score. Sorting by price alone returns cheap irrelevant products. A minimum score of 0.4028 drops the products that score lower, and the agent gets the four cheapest products that pass it."><defs>${SYMBOLS.replace(/id="/g, `id="${U}`)}<marker id="${U}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--u-line)"/></marker></defs></svg><p class="u-sr" aria-live="polite"></p></div>`;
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
    const A = [[8, 112, 0], [20, 92, 1], [32, 104, 0], [45, 48, 1], [55, 36, 1], [70, 66, 1], [85, 60, 0], [105, 20, 1], [122, 84, 0], [140, 10, 1], [158, 44, 0], [172, 100, 0], [190, 26, 1], [205, 52, 1]];
    const LINE = 75, S0 = 0.65, k = (S0 - 0.4028) / LINE; // score = S0 - y * k
    const yOf = (s) => (S0 - s) / k;
    const SX = PH ? 1.5 : 2.7, SY = PH ? 1.15 : 1.6, W = PH ? 330 : 580, H = 124 * SY; // plot scale and size
    const ox = PH ? 48 : 56, oy = 30, X = (p) => ox + 12 + p[0] * SX, Y = (p) => oy + p[1] * SY + 6;
    txt(svg, 0, 14, 'cheapest first', 'tb');
    el(svg, 'path', { d: `M ${ox} ${oy + H} L ${ox} ${oy - 4}`, class: 'ar', style: 'stroke:var(--u-muted)', 'marker-end': `url(#${U}ah)` });
    el(svg, 'path', { d: `M ${ox} ${oy + H} L ${ox + W + 4} ${oy + H}`, class: 'ar', style: 'stroke:var(--u-muted)', 'marker-end': `url(#${U}ah)` });
    txt(svg, ox + W, oy + H + 18, 'price', 't', 'end');
    txt(svg, ox - 8, oy + 8, 'score', 't', 'end');
    const dots = A.map((p) => el(svg, 'circle', { cx: X(p), cy: Y(p), r: 6, fill: p[2] ? 'var(--u-tick)' : 'none', stroke: p[2] ? 'none' : 'var(--u-muted)', 'stroke-width': 1.5, style: 'transition:opacity .2s' }));
    const line = el(svg, 'g');
    el(line, 'path', { d: `M ${ox} 0 L ${ox + W} 0`, stroke: 'var(--u-acc)', 'stroke-dasharray': '6 5', 'stroke-width': 1.6 });
    const rings = el(svg, 'g');
    // the agent's results: a column next to the plot, cheapest first, like a results list
    const SL = (i) => (PH ? [ox + 40 + i * 62, oy + H + 34] : [ox + W + 20, oy + 2 + i * 50]);
    svg.setAttribute('viewBox', PH ? `0 0 400 ${Math.ceil(oy + H + 34 + 52)}` : '0 0 720 258');
    const slots = [0, 1, 2, 3].map((i) => { const [x, y] = SL(i); slot(svg, x, y, 46); return el(svg, 'g'); });
    slider(controls(), 'minimum score', 0.24, 0.65, 0.0001, 0.4028, (v) => v.toFixed(4), (s) => {
      const cut = yOf(s);
      move(line, 0, oy + cut * SY + 6);
      dots.forEach((d, i) => { d.style.opacity = A[i][1] > cut ? 0.25 : 1; });
      const picked = A.filter((p) => p[1] <= cut).sort((a, b) => a[0] - b[0]).slice(0, 4);
      say(`Minimum score ${s.toFixed(4)}: the agent gets ${picked.length} products, ${picked.filter((p) => p[2]).length} relevant`);
      rings.replaceChildren();
      picked.forEach((p, i) => {
        el(rings, 'circle', { cx: X(p), cy: Y(p), r: 10, fill: 'none', stroke: 'var(--u-acc)', 'stroke-width': 2 });
        txt(rings, X(p), Y(p) - 15, i + 1, 'sm', 'middle', 'fill:var(--u-acc);font-weight:600');
      });
      slots.forEach((g, i) => {
        g.replaceChildren();
        const p = picked[i], [x, y] = SL(i);
        if (p) { txt(g, x + 5, y + 13, i + 1, 'sm', 'start', 'fill:var(--u-acc);font-weight:600'); mark(g, p[2], x + 12, y + 12, 22); }
      });
    }, [0.4028]);
  };
  render();
  new ResizeObserver(() => {
    const w = node.clientWidth;
    if (w > 0 && (w < PHONE) !== phone) render();
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
