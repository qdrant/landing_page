/*
 * golden-set island for the agentic product search guide.
 * 3. Golden set, then P@4: model judges label a pair, the pair joins the golden set, the agent's page is scored by looking labels up there.
 * Values are invented for the example unless the guide states them.
 */
const SYMBOLS = '<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 6V2H8"/><path d="m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"/><path d="M2 12h2"/><path d="M9 11v2"/><path d="M15 11v2"/><path d="M20 12h2"/></symbol><symbol id="i-store" viewBox="0 0 24 24"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></symbol><symbol id="i-doc" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol><symbol id="i-scale" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></symbol><symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol><symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol><symbol id="i-cart" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></symbol><symbol id="i-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol><symbol id="i-package" viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></symbol>';
const PHONE = 560; // narrower hosts get the phone layout
let count = 0;

export function mount(node) {
  let phone = null, observers = [];
  const render = () => {
  phone = node.clientWidth > 0 && node.clientWidth < PHONE;
  const U = `golden-set-${++count}-`;
  const NS = 'http://www.w3.org/2000/svg';
  const isPhone = () => phone;
  observers.forEach((o) => o.disconnect());
  observers = [];
  const IO = (cb, opt) => { const o = new IntersectionObserver(cb, opt); observers.push(o); return o; };
  const IMG = new Proxy({}, { get: (_, k) => `/docs/ecommerce-search/products/${String(k)}.jpg` });
  node.classList.add('u-fig');
  node.innerHTML = `<div class="qi-fig"><svg class="qi-svg" viewBox="0 0 720 244" role="img" aria-label="Three model judges vote on whether a product matches the query ugly christmas sweater, and the majority label joins the golden set. P@4 looks up the label of each of the four products the agent sees: 3 of 4 are relevant."><defs>${SYMBOLS.replace(/id="/g, `id="${U}`)}<marker id="${U}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--u-line)"/></marker></defs></svg><p class="u-sr" aria-live="polite"></p></div>`;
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
    const G = PH ? { w: 400, h: 506, lw: 400, rx: 0, oy: 262, rw: 400, st: 94 } : { w: 720, h: 244, lw: 340, rx: 360, oy: 0, rw: 360, st: 84 };
    svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
    const steps = [];
    const hide = { opacity: 0 }, show = { opacity: 1 };
    // left card: building the golden set
    el(svg, 'rect', { x: 0, y: 0, width: G.lw, height: 244, rx: 10, class: 'box' });
    txt(svg, 14, 22, 'golden set', 'sm');
    el(svg, 'rect', { x: 14, y: 34, width: 230, height: 28, rx: 14, fill: 'none', stroke: 'var(--u-line)' });
    txt(svg, 129, 53, 'ugly christmas sweater', 'm', 'middle');
    photo(svg, 'p4-1', 14, 78, 96);
    [1, 1, 0].forEach((ok, i) => {
      const y = 80 + i * 32;
      icon(svg, 'bot', 124, y, 22, 'var(--u-muted)');
      const g = el(svg, 'g');
      mark(g, ok, 150, y + 1, 20);
      el(g, 'path', { d: `M 174 ${y + 11} Q 196 ${y + 11} 206 126`, fill: 'none', stroke: 'var(--u-line)', 'stroke-width': 1.4 });
      steps.push([g, hide, show, 0.3, 0.3 + i * 0.4]);
    });
    const badge = el(svg, 'g');
    el(badge, 'circle', { cx: 222, cy: 126, r: 16, fill: 'var(--u-tick)' });
    icon(badge, 'check', 212, 116, 20, '#fff');
    steps.push([badge, hide, show, 0.3, 1.6]);
    // the stack of labeled pairs; row 0 is the pair just judged
    const ROWS = [['p4-1', 1], ['p4-0', 1], ['p4-2', 1], ['p4-3', 0], ['t0', 0]];
    const SX = 262, rowY = r => 72 + r * 34;
    el(svg, 'path', { d: `M ${SX - 8} 64 L ${SX - 8} 236`, stroke: 'var(--u-border)' });
    ROWS.forEach(([k, ok], r) => {
      const g = el(svg, 'g', r ? { opacity: 0.55 } : {});
      photo(g, k, SX, rowY(r), 26);
      mark(g, ok, SX + 32, rowY(r) + 4, 18);
      if (r === 0) steps.push([g, { opacity: 0, transform: `translate(${206 - SX}px,${110 - rowY(0)}px)` }, { opacity: 1, transform: 'translate(0px,0px)' }, 0.7, 2.1]);
    });
    // second card: P@4 on the four products the agent sees
    el(svg, 'rect', { x: G.rx, y: G.oy, width: G.rw, height: 244, rx: 10, class: 'box' });
    txt(svg, G.rx + 14, G.oy + 22, 'P@4', 'sm');
    const PAGE = [['p4-0', 1, 1], ['p4-1', 1, 0], ['p4-2', 1, 2], ['p4-3', 0, 3]];
    PAGE.forEach(([k, ok, r], i) => {
      const x = G.rx + 18 + i * G.st;
      photo(svg, k, x, G.oy + 52, 72);
      const g = el(svg, 'g');
      mark(g, ok, x + 24, G.oy + 136, 24);
      const fx = SX + 32 - (x + 24), fy = rowY(r) + 4 - (G.oy + 136);
      steps.push([g, { opacity: 0, transform: `translate(${fx}px,${fy}px)` }, { opacity: 1, transform: 'translate(0px,0px)' }, 0.8, 3.0 + i * 0.3]);
    });
    const score = el(svg, 'g');
    txt(score, G.rx + G.rw / 2, G.oy + 210, 'P@4 = 3/4', 'tb', 'middle', 'font-size:24px');
    steps.push([score, hide, show, 0.4, 4.4]);
    timeline(svg, steps);
  };
  render();
  new ResizeObserver(() => {
    const w = node.clientWidth;
    if (w > 0 && (w < PHONE) !== phone) render();
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
