/*
 * fusion-methods island for the agentic product search guide.
 * 9. Fusion: query, three ranked lists; each method turns them into one order, and the frame holds what the agent sees.
 * Values are invented for the example unless the guide states them.
 */
const SYMBOLS = '<symbol id="i-bot" viewBox="0 0 24 24"><path d="M12 6V2H8"/><path d="m8 18-4 4V8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2Z"/><path d="M2 12h2"/><path d="M9 11v2"/><path d="M15 11v2"/><path d="M20 12h2"/></symbol><symbol id="i-store" viewBox="0 0 24 24"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/></symbol><symbol id="i-doc" viewBox="0 0 24 24"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/></symbol><symbol id="i-scale" viewBox="0 0 24 24"><path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/></symbol><symbol id="i-check" viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></symbol><symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol><symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></symbol><symbol id="i-cart" viewBox="0 0 24 24"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></symbol><symbol id="i-card" viewBox="0 0 24 24"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></symbol><symbol id="i-package" viewBox="0 0 24 24"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></symbol>';
const PHONE = 560; // narrower hosts get the phone layout
let count = 0;

export function mount(node) {
  let phone = null, observers = [];
  const render = () => {
  phone = node.clientWidth > 0 && node.clientWidth < PHONE;
  const U = `fusion-methods-${++count}-`;
  const NS = 'http://www.w3.org/2000/svg';
  const isPhone = () => phone;
  observers.forEach((o) => o.disconnect());
  observers = [];
  const IO = (cb, opt) => { const o = new IntersectionObserver(cb, opt); observers.push(o); return o; };
  const IMG = new Proxy({}, { get: (_, k) => `/docs/ecommerce-search/products/${String(k)}.jpg` });
  node.classList.add('u-fig');
  node.innerHTML = `<div class="qi-fig"><svg class="qi-svg" viewBox="0 0 720 336" role="img" aria-label="Three ranked lists for the query ugly christmas sweater, from words, meaning, and photo search. RRF adds a score from each list that depends only on the product's position, DBSF rescales each list to 0 to 1 and adds the scores, and photo reranking orders the deduplicated words and meaning candidates by photo similarity to the query. Each method puts a different set of products in the four places the agent sees."><defs>${SYMBOLS.replace(/id="/g, `id="${U}`)}<marker id="${U}ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--u-line)"/></marker></defs></svg><p class="u-sr" aria-live="polite"></p></div>`;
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
      ? { w: 400, h: 452, ps: 30, cx: { words: 8, meaning: 138, photo: 268 }, ry: [84, 120, 156, 204], tx: 56, tw: 64, pos: 11, po: 20, ny: 60, dy: 196, sy: 76, st: 11, cy: 22, qx: 90, fx: 70, f0: 252, fs: 40, fw: 200 }
      : { w: 720, h: 336, ps: 40, cx: { words: 18, meaning: 184, photo: 350 }, ry: [92, 140, 188, 252], tx: 78, tw: 80, pos: 12, po: 24, ny: 62, dy: 242, sy: 82, st: 14, cy: 30, qx: 250, fx: 540, f0: 92, fs: 48, fw: 118 };
    svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
    const PS = G.ps, BO = PS / 2 - 4; // photo size; bar offset inside a fused row
    const S = 'p4-1', A = 'p4-2', B = 't1', C = 'd1', D = 'p4-0';
    // [product, position, score]; the 4th item sits deep in the list
    const LISTS = {
      words: { max: 25, items: [[A, 1, 18.5], [B, 2, 13.9], [C, 3, 13.6], [S, 12, 12.0]] },
      meaning: { max: 1, items: [[B, 1, 0.86], [D, 2, 0.85], [A, 3, 0.83], [S, 115, 0.72]] },
      photo: { max: 1, items: [[S, 1, 0.31], [D, 2, 0.26], [C, 3, 0.24], [B, 9, 0.2]] },
    };
    const SIM = { [S]: 0.31, [D]: 0.26, [C]: 0.24, [A]: 0.22, [B]: 0.19 };
    const PRODS = [A, B, C, D, S];
    const LEGS = ['words', 'meaning', 'photo'];
    const COL = { words: 'var(--u-words)', meaning: 'var(--u-meaning)', photo: 'var(--u-photo)' };
    const CX = G.cx;
    const RY = G.ry, TX = G.tx, TW = G.tw; // row tops; bar start and full width inside a column
    const FX = G.fx, FY = (r) => G.f0 + r * G.fs, FB = FX + PS + 12, FW = G.fw; // fused list
    const SP = 1.8; // slow-down for every delay and tween
    let run = 0, ghosts = [], touched = false;
    function tween(e, to, ms, delay = 0) {
      const r = run;
      ms *= SP; delay *= SP;
      const from = {}; for (const k in to) from[k] = +e.getAttribute(k);
      if (still) { for (const k in to) e.setAttribute(k, to[k]); return; }
      setTimeout(() => { if (r !== run) return; const t0 = performance.now(); const f = (t) => {
        if (r !== run) return;
        let p = Math.min(1, (t - t0) / ms); p = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
        for (const k in to) e.setAttribute(k, from[k] + (to[k] - from[k]) * p);
        if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }, delay);
    }
    const fade = (e, o, ms = 300) => { e.style.transition = still ? 'none' : `opacity ${ms * SP}ms`; e.style.opacity = o; };
    // glow for the sweater
    const defs = el(svg, 'defs'), flt = el(defs, 'filter', { id: U + 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' });
    el(flt, 'feGaussianBlur', { stdDeviation: 3.5, result: 'b' });
    const mg = el(flt, 'feMerge'); el(mg, 'feMergeNode', { in: 'b' }); el(mg, 'feMergeNode', { in: 'SourceGraphic' });
    const halo = (p, x, y) => el(p, 'rect', { x: x - 3, y: y - 3, width: PS + 6, height: PS + 6, rx: 8, fill: 'none', stroke: 'var(--u-hot)', 'stroke-width': 2.5, filter: `url(#${U}glow)` });
    // query
    el(svg, 'rect', { x: G.qx, y: 4, width: 220, height: 30, rx: 15, class: 'box' });
    txt(svg, G.qx + 110, 24, 'ugly christmas sweater', 'm', 'middle');
    // columns
    const cols = {};
    for (const leg of LEGS) {
      const x = CX[leg], g = el(svg, 'g');
      txt(g, x + G.po, G.ny, leg, 'sm', 'start', `fill:${COL[leg]}`);
      txt(g, x + G.po + PS / 2, G.dy, '⋮', 'tb', 'middle', 'fill:var(--u-muted)');
      // DBSF scale: own range first, then 0 … 1 for every list
      const scale = el(g, 'g');
      const lo = txt(scale, x + TX, G.sy, '0', 'm', 'start', 'font-size:12px');
      const hi = txt(scale, x + TX + TW, G.sy, LISTS[leg].max, 'm', 'end', 'font-size:12px');
      const band = el(g, 'rect', { x: x + TX, y: RY[0] + G.cy - 12, width: 0, height: RY[3] - RY[0] + 24, rx: 4, fill: COL[leg], 'fill-opacity': 0.2 });
      const items = LISTS[leg].items.map(([k, pos, sc], i) => {
        const y = RY[i], cy = y + G.cy;
        const posT = txt(g, x + G.pos, y + PS / 2 + 5, pos, 'sm', 'end');
        photo(g, k, x + G.po, y, PS);
        if (k === S) halo(g, x + G.po, y);
        const score = txt(g, x + TX, y + G.st, leg === 'words' ? sc.toFixed(1) : sc.toFixed(2), 'm', 'start', 'font-size:12px');
        const track = el(g, 'path', { d: `M ${x + TX} ${cy} L ${x + TX + TW} ${cy}`, stroke: 'var(--u-line)' });
        const fill = el(g, 'rect', { x: x + TX, y: cy - 4, width: 0, height: 8, rx: 2, fill: COL[leg] });
        return { k, pos, sc, posT, score, track, fill, x0: x + TX, cy };
      });
      cols[leg] = { g, scale, lo, hi, band, items, x };
    }
    el(svg, 'rect', { x: FX - 8, y: FY(0) - 8, width: G.w - FX + 6 - (PH ? 14 : 0), height: 4 * G.fs + 4, rx: 8, fill: 'none', stroke: 'var(--u-hot)', 'stroke-width': 1.5 });
    const fused = {};
    PRODS.forEach((k, i) => {
      const g = el(svg, 'g');
      g.style.transition = still ? 'none' : `transform ${0.7 * SP}s ${EASE}, opacity .3s`;
      photo(g, k, FX, FY(0), PS);
      if (k === S) halo(g, FX, FY(0));
      fused[k] = { g, segs: [], row: i };
    });
    const bus = el(svg, 'g', { opacity: 0 });
    const BX = PH ? 397 : 524, BE = PH ? FB + FW * 0.9 : FX - 4;
    el(bus, 'path', { d: `M ${G.qx + 220} 19 L ${BX} 19 L ${BX} ${FY(4) + PS / 2}`, fill: 'none', stroke: COL.photo, 'stroke-width': 1.4 });
    PRODS.forEach((k, r) => el(bus, 'path', { d: `M ${BX} ${FY(r) + PS / 2} L ${BE} ${FY(r) + PS / 2}`, stroke: COL.photo, 'stroke-width': 1.4 }));
    let timers = [];
    const later = (f, ms) => timers.push(setTimeout(f, still ? 0 : ms * SP));
    const placeRow = (k, r) => { fused[k].row = r; move(fused[k].g, 0, FY(r) - FY(0)); fade(fused[k].g, r < 4 ? 1 : 0.35); };
    function reset() {
      timers.forEach(clearTimeout); timers = []; run++;
      ghosts.forEach((g) => g.remove()); ghosts = [];
      for (const leg of LEGS) {
        const c = cols[leg]; fade(c.g, 1, 0); fade(c.scale, 0, 0); fade(c.band, 1, 0);
        c.band.setAttribute('width', 0); c.band.setAttribute('x', c.x + TX);
        c.lo.textContent = '0'; c.hi.textContent = LISTS[leg].max; fade(c.lo, 1, 0); fade(c.hi, 1, 0);
        c.items.forEach((it) => { it.fill.setAttribute('width', 0); fade(it.fill, 1, 0); fade(it.score, 0, 0); fade(it.posT, 0, 0); fade(it.track, 1, 0); });
      }
      PRODS.forEach((k, i) => { fused[k].segs.forEach((s) => s.remove()); fused[k].segs = []; placeRow(k, i); fade(fused[k].g, 0, 0); });
      fade(bus, 0, 0);
    }
    // each list's bars fly into the fused rows one list at a time and add up; then the rows sort
    function sumAndSort(val, unit, delay) {
      const tot = Object.fromEntries(PRODS.map((k) => [k, 0]));
      PRODS.forEach((k) => later(() => fade(fused[k].g, 1), delay));
      LEGS.forEach((leg, li) => cols[leg].items.forEach((it) => later(() => {
        const f = fused[it.k], w = val(leg, it) * unit, x = FB + tot[it.k] * unit, off = FY(f.row) - FY(0);
        const seg = el(f.g, 'rect', { x: it.x0, y: it.cy - 4 - off, width: val(leg, it) * TW, height: 8, fill: COL[leg], stroke: 'var(--u-bg)', 'stroke-width': 1.5 });
        f.segs.push(seg); tot[it.k] += val(leg, it);
        tween(seg, { x, y: FY(0) + BO, width: w }, 700);
      }, delay + li * 800)));
      later(() => PRODS.slice().sort((a, b) => tot[b] - tot[a]).forEach((k, r) => placeRow(k, r)), delay + 3 * 800 + 400);
    }
    const METHODS = {
      rrf() { // only the position counts: 1 / (2 + position), the same in every list
        const v = (leg, it) => (1 / (2 + it.pos)) * 3;
        for (const leg of LEGS) cols[leg].items.forEach((it) => { fade(it.posT, 1); it.fill.setAttribute('width', v(leg, it) * TW); fade(it.fill, 0, 0); });
        later(() => { for (const leg of LEGS) cols[leg].items.forEach((it) => fade(it.fill, 1, 500)); }, 600);
        sumAndSort(v, FW / 0.7 / 3, 1600);
      },
      dbsf() { // own scales first; mean ± 3 std of each list becomes the shared 0 … 1
        const norm = {};
        for (const leg of LEGS) {
          const c = cols[leg], mx = LISTS[leg].max;
          fade(c.scale, 1);
          c.items.forEach((it) => { fade(it.score, 1); it.fill.setAttribute('width', (it.sc / mx) * TW); });
          const s = c.items.map((i) => i.sc), m = s.reduce((a, b) => a + b) / s.length;
          const sd = Math.sqrt(s.reduce((a, b) => a + (b - m) ** 2, 0) / s.length), lo = m - 3 * sd, hi = m + 3 * sd;
          norm[leg] = (sc) => (sc - lo) / (hi - lo);
          later(() => tween(c.band, { x: c.x + TX + (lo / mx) * TW, width: ((hi - lo) / mx) * TW }, 700), 1000);
          later(() => {
            tween(c.band, { x: c.x + TX, width: TW }, 1000);
            c.items.forEach((it) => tween(it.fill, { width: norm[leg](it.sc) * TW }, 1000));
            fade(c.lo, 0, 200); fade(c.hi, 0, 200);
          }, 2300);
          later(() => { c.hi.textContent = '1'; fade(c.lo, 1, 300); fade(c.hi, 1, 300); }, 3300);
        }
        later(() => { for (const leg of LEGS) fade(cols[leg].band, 0); }, 4200);
        sumAndSort((leg, it) => norm[leg](it.sc), FW / 1.45, 4400);
      },
      rerank() { // words and meaning only admit candidates; each candidate's photo is compared with the query
        fade(cols.photo.g, 0.15);
        for (const leg of LEGS) cols[leg].items.forEach((it) => fade(it.track, 0));
        const seen = new Set();
        ['words', 'meaning'].forEach((leg, li) => cols[leg].items.forEach((it, i) => later(() => {
          const f = fused[it.k], ghost = el(svg, 'g');
          photo(ghost, it.k, 0, 0, PS);
          const sx = cols[leg].x + G.po, sy = RY[i], tx = FX, ty = FY(f.row);
          ghost.setAttribute('transform', `translate(${sx},${sy})`);
          if (!still) ghost.animate([{ transform: `translate(${sx}px,${sy}px)` }, { transform: `translate(${tx}px,${ty}px)` }], { duration: 700 * SP, easing: 'ease-in-out', fill: 'forwards' });
          const done = () => { ghost.remove(); if (!seen.has(it.k)) { seen.add(it.k); fade(f.g, 1, 0); } };
          ghosts.push(ghost);
          if (still) done(); else timers.push(setTimeout(done, 720 * SP));
        }, 600 + li * 1200 + i * 200)));
        later(() => fade(bus, 1, 400), 3400);
        PRODS.forEach((k) => later(() => {
          const f = fused[k], seg = el(f.g, 'rect', { x: FB, y: FY(0) + BO, width: 0, height: 8, rx: 2, fill: COL.photo });
          f.segs.push(seg); tween(seg, { width: (SIM[k] / 0.31) * FW * 0.85 }, 700);
        }, 4000));
        later(() => { fade(bus, 0); PRODS.slice().sort((a, b) => SIM[b] - SIM[a]).forEach((k, r) => placeRow(k, r)); }, 5200);
      },
    };
    const ctl = controls();
    const opts = [['rrf', 'RRF'], ['dbsf', 'DBSF'], ['rerank', 'photo rerank']];
    const cs = opts.map(([m, t]) => chip(ctl, t, false, () => { touched = true; cs.forEach((c, i) => c.setAttribute('aria-pressed', opts[i][0] === m)); reset(); later(METHODS[m], 50); }));
    reset();
    IO((es, o) => { if (es[0].isIntersecting) { if (!touched) cs[0].click(); o.disconnect(); } }, { threshold: 0.6 }).observe(svg);
  };
  render();
  new ResizeObserver(() => {
    const w = node.clientWidth;
    if (w > 0 && (w < PHONE) !== phone) render();
  }).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
