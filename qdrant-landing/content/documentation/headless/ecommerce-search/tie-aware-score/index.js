/*
 * tie-aware-score island for the agentic product search guide.
 * 4. Ties: equal score bars show the tie; pick which tied product takes the 4th place, or watch each take a turn.
 * Values are invented for the example unless the guide states them.
 */
const SYMBOLS = '<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 6V2H8"/><path d="m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"/><path d="M2 12h2"/><path d="M9 11v2"/><path d="M15 11v2"/><path d="M20 12h2"/></symbol><symbol id="i-store" viewBox="0 0 24 24"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></symbol><symbol id="i-doc" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol><symbol id="i-scale" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></symbol><symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol><symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol><symbol id="i-cart" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></symbol><symbol id="i-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol><symbol id="i-package" viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></symbol>';
const PHONE = 560; // narrower hosts get the phone layout
let count = 0;

export function mount(node) {
  let phone = null, observers = [];
  const render = () => {
  phone = node.clientWidth > 0 && node.clientWidth < PHONE;
  const U = `tie-aware-score-${++count}-`;
  const NS = 'http://www.w3.org/2000/svg';
  const isPhone = () => phone;
  observers.forEach((o) => o.disconnect());
  observers = [];
  const IO = (cb, opt) => { const o = new IntersectionObserver(cb, opt); observers.push(o); return o; };
  const IMG = new Proxy({}, { get: (_, k) => `/docs/ecommerce-search/products/${String(k)}.jpg` });
  node.classList.add('u-fig');
  node.innerHTML = `<div class="qi-fig"><svg class="qi-svg" viewBox="0 0 720 310" role="img" aria-label="Three products with the same score compete for place 4. Each one in that place gives a different P@4, 0.75 or 0.50, and the tie-aware P@4 averages them: (0.75 + 0.50 + 0.50) / 3 = 0.58."><defs>${SYMBOLS.replace(/id="/g, `id="${U}`)}<marker id="${U}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--u-line)"/></marker></defs></svg><p class="u-sr" aria-live="polite"></p></div>`;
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
      ? { w: 400, h: 440, ps: 72, px: (i) => 8 + i * 82, by: 108, bs: 0.78, mx: 24, my: 118, sl: 254, tb: [40, 148, 320, 150], tx: (i) => 56 + i * 100, ty: 160, ar: 'M 290 146 L 290 108', dy: -127, lc: 200, ly: [332, 360, 388], ay: 422 }
      : { w: 720, h: 310, ps: 92, px: (i) => 20 + i * 104, by: 128, bs: 1, mx: 34, my: 140, sl: 332, tb: [466, 22, 246, 150], tx: (i) => 478 + i * 78, ty: 34, ar: 'M 470 76 L 430 76', dy: 0, lc: 360, ly: [204, 232, 260], ay: 294 };
    svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
    const sbar = (p, x, y, w, fill = 'var(--u-line)') => el(p, 'rect', { x, y, width: w, height: 6, rx: 2, fill });
    [['t0', 1, 74], ['t1', 0, 64], ['t2', 1, 56]].forEach(([k, ok, w], i) => {
      photo(svg, k, G.px(i), 30, G.ps);
      sbar(svg, G.px(i), G.by, w * G.bs);
      mark(svg, ok, G.px(i) + G.mx, G.my, 24);
    });
    slot(svg, G.sl, 30, G.ps);
    const q = txt(svg, G.sl + G.ps / 2, 30 + G.ps / 2 + 8, '?', 'tb', 'middle', 'font-size:22px;fill:var(--u-muted)');
    el(svg, 'rect', { x: G.tb[0], y: G.tb[1], width: G.tb[2], height: G.tb[3], rx: 10, fill: 'none', stroke: 'var(--u-line)', 'stroke-dasharray': '5 4' });
    const tied = [['d0', 1, 0.75], ['d1', 0, 0.5], ['d2', 0, 0.5]];
    const groups = tied.map(([k, ok], i) => {
      const x = G.tx(i), g = el(svg, 'g', { style: `transition:transform .6s ${EASE}` });
      photo(g, k, x, G.ty, 66);
      sbar(g, x, G.ty + 72, 44, 'var(--u-acc)');
      mark(g, ok, x + 22, G.ty + 84, 22);
      return g;
    });
    arrow(svg, G.ar);
    // readouts: one line per page, built from that page's four marks
    const lines = tied.map(([, ok, v], i) => {
      const t = txt(svg, G.lc, G.ly[i], '', 'm', 'middle', 'font-size:15px;opacity:0;transition:opacity .3s');
      const marks = [1, 0, 1, ok];
      marks.forEach((m, j) => { const s = el(t, 'tspan', { fill: m ? 'var(--u-tick)' : 'var(--u-cross)', style: 'font-weight:600' }); s.textContent = (m ? '✓' : '✗') + (j < 3 ? ' ' : ''); });
      const r = el(t, 'tspan', { fill: 'var(--u-fg)' }); r.textContent = `  →  ${ok ? 3 : 2}/4 = ${v.toFixed(2)}`;
      return t;
    });
    const avg = txt(svg, G.lc, G.ay, '(0.75 + 0.50 + 0.50) / 3 = 0.58', 'tb', 'middle', 'font-size:15px;opacity:0;transition:opacity .3s');
    const show = (ls, a) => { lines.forEach((l, i) => l.style.opacity = ls.includes(i) ? 1 : 0); avg.style.opacity = a ? 1 : 0; };
    const ctl = controls();
    const chips = [];
    let touched = false;
    let timer = [];
    function place(sel) {
      groups.forEach((g, i) => move(g, i === sel ? G.sl + (G.ps - 66) / 2 - G.tx(i) : 0, i === sel ? G.dy : 0));
      q.style.opacity = sel < 0 ? 1 : 0;
    }
    function set(sel) {
      timer.forEach(clearTimeout); timer = [];
      chips.forEach((c, i) => c.setAttribute('aria-pressed', i === sel));
      say(sel < 3 ? `Tied product ${sel + 1} in place 4: P@4 ${tied[sel][2].toFixed(2)}` : 'Each tied product in place 4 in turn, average P@4 0.58');
      if (sel < 3) { place(sel); show([sel], false); return; }
      // average: each tied product takes a turn in the 4th place; its page's readout stays
      if (still) { place(-1); show([0, 1, 2], true); return; }
      show([], false);
      [0, 1, 2].forEach((i) => timer.push(setTimeout(() => { place(i); show([0, 1, 2].slice(0, i + 1), false); }, i * 1200)));
      timer.push(setTimeout(() => { place(-1); show([0, 1, 2], true); }, 3600));
    }
    tied.forEach(([k], i) => chips.push(chip(ctl, `<img src="${IMG[k]}" alt="tied product ${i + 1}" width="22" height="22" style="border-radius:3px;background:#fff">`, false, () => { touched = true; set(i); })));
    chips.push(chip(ctl, 'average', true, () => { touched = true; set(3); }));
    place(-1); show([0, 1, 2], true);
    IO((es, o) => { if (es[0].isIntersecting) { if (!touched) set(3); o.disconnect(); } }, { threshold: 0.6 }).observe(svg);
  };
  render();
  new ResizeObserver(() => {
    const w = node.clientWidth;
    if (w > 0 && (w < PHONE) !== phone) render();
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
