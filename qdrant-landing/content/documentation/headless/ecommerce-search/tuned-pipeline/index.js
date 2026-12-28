/*
 * tuned-pipeline island for the agentic product search guide.
 * 2. Pipeline: one row, a toggle between the baseline and the tuned pipeline. Changed parts move and turn purple.
 * Values are invented for the example unless the guide states them.
 */
const SYMBOLS = '<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 6V2H8"/><path d="m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"/><path d="M2 12h2"/><path d="M9 11v2"/><path d="M15 11v2"/><path d="M20 12h2"/></symbol><symbol id="i-store" viewBox="0 0 24 24"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></symbol><symbol id="i-doc" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol><symbol id="i-scale" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></symbol><symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol><symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol><symbol id="i-cart" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></symbol><symbol id="i-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol><symbol id="i-package" viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></symbol>';
const PHONE = 560; // narrower hosts get the phone layout
let count = 0;

export function mount(node) {
  let phone = null, observers = [];
  const render = () => {
  phone = node.clientWidth > 0 && node.clientWidth < PHONE;
  const U = `tuned-pipeline-${++count}-`;
  const NS = 'http://www.w3.org/2000/svg';
  const isPhone = () => phone;
  observers.forEach((o) => o.disconnect());
  observers = [];
  const IO = (cb, opt) => { const o = new IntersectionObserver(cb, opt); observers.push(o); return o; };
  const IMG = new Proxy({}, { get: (_, k) => `/docs/ecommerce-search/products/${String(k)}.jpg` });
  node.classList.add('u-fig');
  node.innerHTML = `<div class="qi-fig"><svg class="qi-svg" viewBox="0 0 720 112" role="img" aria-label="The baseline pipeline finds candidates by words, meaning, and photos, fuses them with RRF, and adds a large boost: P@4 0.59. The tuned pipeline cuts the words query, uses photos to order the candidates, and shrinks the boost: P@4 0.73."><defs>${SYMBOLS.replace(/id="/g, `id="${U}`)}<marker id="${U}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--u-line)"/></marker></defs></svg><p class="u-sr" aria-live="polite"></p></div>`;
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
    const G = PH
      ? { w: 400, h: 184, lab: [['find', 0, 36], ['order', 200, 60], ['boost', 200, 130], ['P@4', 394, 130]], bl: [0, 14], fx: 0, fy: [44, 72, 100], ox: 200, oy: 66, bx: 200, by: 138, gx: 126, a1: 'M 176 86 L 196 86', a2: 'M 290 108 L 290 134', mv: [207, -26], px: [394, 172] }
      : { w: 720, h: 112, lab: [['find', 96, 14], ['order', 300, 14], ['boost', 450, 14], ['P@4', 712, 14]], bl: [0, 66], fx: 96, fy: [26, 54, 82], ox: 300, oy: 46, bx: 450, by: 46, gx: 222, a1: 'M 272 66 L 296 66', a2: 'M 434 66 L 446 66', mv: [211, -28], px: [712, 76] };
    svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
    G.lab.forEach(([t, x, y], i) => txt(svg, x, y, t, 'sm', i === 3 ? 'end' : 'start'));
    const T = (e, ms = 700, delay = 0) => { e.style.transition = `all ${ms}ms ${EASE} ${delay}ms`; return e; };
    function box(x, y, w, h, t) {
      const g = el(svg, 'g');
      const r = el(g, 'rect', { x, y, width: w, height: h, rx: 5, fill: 'var(--u-surface)', stroke: 'var(--u-line)' });
      txt(g, x + w / 2, y + h / 2 + 5, t, 'sm', 'middle', 'fill:var(--u-fg)');
      return [g, T(r)];
    }
    const label = { base: T(txt(svg, G.bl[0], G.bl[1], 'baseline', 'tb')), tuned: T(txt(svg, G.bl[0], G.bl[1], 'tuned', 'tb', 'start', 'fill:var(--u-acc)')) };
    const [, words] = box(G.fx, G.fy[0], 118, 24, 'words · 200');
    box(G.fx, G.fy[1], 118, 24, 'meaning · 200');
    arrow(svg, G.a1);
    const order = T(el(svg, 'rect', { x: G.ox, y: G.oy, width: 132, height: 40, rx: 6, fill: 'var(--u-surface)', stroke: 'var(--u-border)' }));
    const rrf = T(txt(svg, G.ox + 66, G.oy + 25, 'RRF', 'm', 'middle'));
    const [photos, photosR] = box(G.fx, G.fy[2], 118, 24, 'photos · 200');
    T(photos, 900);
    const glyph = T(el(svg, 'g'), 300);
    const tail = [], base = G.fy[0] + 22;
    for (let i = 0; i < 9; i++) {
      const h = 18 * Math.exp(-i / 3) + 2;
      const r = el(glyph, 'rect', { x: G.gx + i * 5, y: base - h, width: 3.5, height: h, fill: 'var(--u-acc)' });
      if (i > 5) tail.push(T(r, 400, 400));
    }
    el(glyph, 'path', { d: `M ${G.gx + 29} ${G.fy[0]} L ${G.gx + 29} ${G.fy[0] + 24}`, stroke: 'var(--u-acc)', 'stroke-dasharray': '2 2' });
    arrow(svg, G.a2);
    const boostBox = T(el(svg, 'rect', { x: G.bx, y: G.by, width: 110, height: 40, rx: 6, fill: 'var(--u-surface)', stroke: 'var(--u-border)' }));
    const bar = T(el(svg, 'rect', { x: G.bx + 10, y: G.by + 14, width: 88, height: 12, rx: 2, fill: 'var(--u-boost)' }), 800);
    const p0 = T(txt(svg, G.px[0], G.px[1], '0.59', 'tb', 'end', 'font-size:28px'));
    const p1 = T(txt(svg, G.px[0], G.px[1], '0.73', 'tb', 'end', 'font-size:28px;fill:var(--u-acc)'));
    function set(tuned) {
      const on = (e, v) => { e.style.opacity = v ? 1 : 0; };
      on(label.base, !tuned); on(label.tuned, tuned); on(rrf, !tuned); on(p0, !tuned); on(p1, tuned); on(glyph, tuned);
      tail.forEach((r) => { r.style.opacity = tuned ? 0.15 : 1; });
      move(photos, tuned ? G.mv[0] : 0, tuned ? G.mv[1] : 0);
      for (const r of [words, photosR, order, boostBox]) { r.style.fill = tuned ? 'var(--u-acc-deep)' : 'var(--u-surface)'; r.style.stroke = tuned ? 'var(--u-acc)' : (r === words || r === photosR ? 'var(--u-line)' : 'var(--u-border)'); }
      bar.setAttribute('width', tuned ? 10 : 88);
      say(tuned ? 'Tuned pipeline: P@4 0.73' : 'Baseline pipeline: P@4 0.59');
    }
    const ctl = controls();
    const b = chip(ctl, toggleLabel('tuned'), false, () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); set(v); });
    set(false);
  };
  render();
  new ResizeObserver(() => {
    const w = node.clientWidth;
    if (w > 0 && (w < PHONE) !== phone) render();
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
