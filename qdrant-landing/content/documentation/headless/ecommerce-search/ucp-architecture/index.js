/*
 * ucp-architecture island for the agentic product search guide.
 * 1. UCP: plays when scrolled into view. Shared capabilities connect, then the call goes to the shop's search and four products come back.
 * Values are invented for the example unless the guide states them.
 */
const SYMBOLS = '<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 6V2H8"/><path d="m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"/><path d="M2 12h2"/><path d="M9 11v2"/><path d="M15 11v2"/><path d="M20 12h2"/></symbol><symbol id="i-store" viewBox="0 0 24 24"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></symbol><symbol id="i-doc" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol><symbol id="i-scale" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></symbol><symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol><symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol><symbol id="i-cart" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></symbol><symbol id="i-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol><symbol id="i-package" viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></symbol>';
const PHONE = 560; // narrower hosts get the phone layout
let count = 0;

export function mount(node) {
  let phone = null, observers = [];
  const render = () => {
  phone = node.clientWidth > 0 && node.clientWidth < PHONE;
  const U = `ucp-architecture-${++count}-`;
  const NS = 'http://www.w3.org/2000/svg';
  const isPhone = () => phone;
  observers.forEach((o) => o.disconnect());
  observers = [];
  const IO = (cb, opt) => { const o = new IntersectionObserver(cb, opt); observers.push(o); return o; };
  const IMG = new Proxy({}, { get: (_, k) => `/docs/ecommerce-search/products/${String(k)}.jpg` });
  node.classList.add('u-fig');
  node.innerHTML = `<div class="qi-fig"><svg class="qi-svg" viewBox="0 0 720 300" role="img" aria-label="The agent and the shop each list four capabilities and connect only the ones both support, catalog and checkout. The agent calls search_catalog, the shop runs it on its own search, here Qdrant, and four products come back."><defs>${SYMBOLS.replace(/id="/g, `id="${U}`)}<marker id="${U}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--u-line)"/></marker></defs></svg><p class="u-sr" aria-live="polite"></p></div>`;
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
      ? { w: 400, ic: 32, ax: 4, sx: 364, cA: 44, cS: 246, cw: 110, bx: 200, bw: 196, qx: 248, lab: 120, ay: 64, px: 32, ps: 36, pst: 42, back: 150 }
      : { w: 720, ic: 40, ax: 20, sx: 660, cA: 84, cS: 508, cw: 128, bx: 470, bw: 242, qx: 540, lab: 250, ay: 74, px: 160, ps: 44, pst: 50, back: 180 };
    svg.setAttribute('viewBox', `0 0 ${G.w} 300`);
    const caps = [['search', 'catalog'], ['cart', 'cart'], ['card', 'checkout'], ['package', 'order']];
    const agent = [1, 1, 1, 0], shop = [1, 0, 1, 1];
    const steps = []; // [element, from-style, to-style, duration s, delay s]
    const aC = G.ax + G.ic / 2, sC = G.sx + G.ic / 2;
    icon(svg, 'bot', G.ax, 16, G.ic, 'var(--u-agent)');
    txt(svg, aC, G.ay, 'agent', 'sm', 'middle');
    icon(svg, 'store', G.sx, 16, G.ic, 'var(--u-shop)');
    txt(svg, sC, G.ay, 'shop', 'sm', 'middle');
    function column(x, has) {
      caps.forEach(([ic, word], i) => {
        const y = 12 + i * 34, on = has[i], both = agent[i] && shop[i];
        const g = el(svg, 'g');
        const r = el(g, 'rect', { x, y, width: G.cw, height: 26, rx: 6, fill: on ? 'var(--u-surface)' : 'none', stroke: 'var(--u-border)', 'stroke-dasharray': on ? '' : '4 4' });
        icon(g, ic, x + 8, y + 5, 16, 'var(--u-fg)');
        txt(g, x + 32, y + 18, word, 'm');
        if (both) steps.push([r, { fill: 'var(--u-surface)', stroke: 'var(--u-border)' }, { fill: 'var(--u-acc-deep)', stroke: 'var(--u-acc)' }, 0.4, 0.9]);
        else steps.push([g, { opacity: on ? 1 : 0.6 }, { opacity: on ? 0.75 : 0.3 }, 0.4, 0.9]);
      });
    }
    column(G.cA, agent);
    column(G.cS, shop);
    caps.forEach((_, i) => {
      if (!(agent[i] && shop[i])) return;
      const ln = el(svg, 'path', { d: `M ${G.cA + G.cw + 2} ${25 + i * 34} L ${G.cS - 2} ${25 + i * 34}`, stroke: 'var(--u-acc)', 'stroke-width': 2, pathLength: 1, 'stroke-dasharray': 1 });
      steps.push([ln, { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 0.7, 0.3]);
    });
    const y = 196, end = G.qx - 8;
    el(svg, 'rect', { x: G.bx, y: 160, width: G.bw, height: 128, rx: 10, fill: 'none', stroke: 'var(--u-shop)', 'stroke-dasharray': '6 5' });
    el(svg, 'path', { d: `M ${sC} ${G.ay + 10} L ${sC} 160`, stroke: 'var(--u-shop)', 'stroke-dasharray': '6 5' });
    txt(svg, G.bx + 12, 180, "this demo's search", 'sm');
    const q = el(svg, 'rect', { x: G.qx, y: 206, width: 100, height: 34, rx: 6, class: 'box' });
    txt(svg, G.qx + 50, 228, 'Qdrant', 'tb', 'middle');
    arrow(svg, `M ${aC} ${G.ay + 10} L ${aC} ${y - 6}`, { style: 'stroke:var(--u-agent)' });
    arrow(svg, `M ${aC + 8} ${y} L ${end} ${y}`);
    txt(svg, G.lab, y - 8, 'search_catalog', 'm', 'middle');
    const dot = el(svg, 'circle', { cx: aC + 8, cy: y, r: 6, fill: 'var(--u-acc)' });
    steps.push([dot, { transform: 'translate(0px,0px)', opacity: 1 }, { transform: `translate(${end - aC - 8}px,0px)`, opacity: 0 }, 1.0, 1.5]);
    steps.push([q, { stroke: 'var(--u-border)' }, { stroke: 'var(--u-acc)' }, 0.3, 2.4]);
    const back = el(svg, 'g');
    arrow(back, `M ${end} ${y + 66} L ${aC + 8} ${y + 66}`);
    ['p4-0', 'p4-1', 'p4-2', 'p4-3'].forEach((k, i) => photo(back, k, G.px + i * G.pst, y + 18 + (44 - G.ps), G.ps));
    steps.push([back, { transform: `translate(${G.back}px,0px)`, opacity: 0 }, { transform: 'translate(0px,0px)', opacity: 1 }, 0.9, 2.7]);
    function play() {
      for (const [e, from] of steps) { e.style.transition = 'none'; Object.assign(e.style, from); }
      svg.getBoundingClientRect();
      for (const [e, , to, dur, delay] of steps) {
        e.style.transition = still ? 'none' : `all ${dur}s ${EASE} ${delay}s`;
        Object.assign(e.style, to);
      }
    }
    const ctl = controls();
    chip(ctl, '↻ replay', null, play);
    for (const [e, from] of steps) Object.assign(e.style, from);
    IO((es, o) => { if (es[0].isIntersecting) { play(); o.disconnect(); } }, { threshold: 0.6 }).observe(svg);
  };
  render();
  new ResizeObserver(() => {
    const w = node.clientWidth;
    if (w > 0 && (w < PHONE) !== phone) render();
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
