/*
 * recall-speedup-sparse island: recall against speedup for four sparse models on Natural Questions.
 * Source: NQ, 2,000,000 documents, 10,000 queries sampled from them. Recall is the average recall at 10
 * against the exact top 10 of the uncut query. Speedups are server-side, relative to the uncut query, at p95 and p99.
 * Only cuts that keep recall at 90% or above are drawn.
 */

const NS = 'http://www.w3.org/2000/svg';
const DATA = [{"id":"slideon","name":"SlideOn","pts":[{"cfg":"baseline","recall":0.9991,"recall_p50":1.0,"x50":1.0,"x95":1.0,"x99":1.0,"ms":34.95},{"cfg":"64","recall":0.7254,"recall_p50":0.7,"x50":10.47,"x95":10.55,"x99":10.03,"ms":3.34},{"cfg":"128","recall":0.8095,"recall_p50":0.8,"x50":5.09,"x95":5.57,"x99":5.19,"ms":6.87},{"cfg":"256","recall":0.8899,"recall_p50":0.9,"x50":2.46,"x95":2.91,"x99":2.8,"ms":14.2},{"cfg":"512","recall":0.9618,"recall_p50":1.0,"x50":1.36,"x95":1.66,"x99":1.67,"ms":25.72},{"cfg":"768","recall":0.9883,"recall_p50":1.0,"x50":1.05,"x95":1.23,"x99":1.24,"ms":33.28}]},{"id":"granite","name":"Granite 30M","pts":[{"cfg":"baseline","recall":0.9993,"recall_p50":1.0,"x50":1.0,"x95":1.0,"x99":1.0,"ms":12.46},{"cfg":"32","recall":0.781,"recall_p50":0.8,"x50":5.61,"x95":7.39,"x99":8.32,"ms":2.22},{"cfg":"64","recall":0.884,"recall_p50":0.9,"x50":3.07,"x95":4.11,"x99":4.64,"ms":4.06},{"cfg":"128","recall":0.9597,"recall_p50":1.0,"x50":1.67,"x95":2.27,"x99":2.6,"ms":7.46},{"cfg":"256","recall":0.996,"recall_p50":1.0,"x50":1.03,"x95":1.3,"x99":1.49,"ms":12.15},{"cfg":"512","recall":0.9993,"recall_p50":1.0,"x50":1.0,"x95":1.0,"x99":1.01,"ms":12.44}]},{"id":"sparseup","name":"SparseUp","pts":[{"cfg":"baseline","recall":0.9994,"recall_p50":1.0,"x50":1.0,"x95":1.0,"x99":1.0,"ms":12.55},{"cfg":"32","recall":0.6239,"recall_p50":0.6,"x50":9.54,"x95":13.76,"x99":15.14,"ms":1.32},{"cfg":"64","recall":0.7399,"recall_p50":0.8,"x50":5.33,"x95":7.69,"x99":8.44,"ms":2.36},{"cfg":"128","recall":0.8537,"recall_p50":0.9,"x50":2.74,"x95":4.02,"x99":4.6,"ms":4.58},{"cfg":"256","recall":0.9515,"recall_p50":1.0,"x50":1.43,"x95":2.16,"x99":2.51,"ms":8.77},{"cfg":"512","recall":0.9967,"recall_p50":1.0,"x50":1.0,"x95":1.18,"x99":1.37,"ms":12.57},{"cfg":"768","recall":0.9993,"recall_p50":1.0,"x50":1.0,"x95":1.0,"x99":1.03,"ms":12.55}]},{"id":"splade","name":"SPLADE","pts":[{"cfg":"baseline","recall":0.9993,"recall_p50":1.0,"x50":1.0,"x95":1.0,"x99":1.0,"ms":11.1},{"cfg":"32","recall":0.8152,"recall_p50":0.8,"x50":5.63,"x95":4.54,"x99":4.18,"ms":1.97},{"cfg":"64","recall":0.9223,"recall_p50":0.9,"x50":2.57,"x95":2.42,"x99":2.33,"ms":4.31},{"cfg":"128","recall":0.9862,"recall_p50":1.0,"x50":1.28,"x95":1.4,"x99":1.45,"ms":8.64},{"cfg":"256","recall":0.9992,"recall_p50":1.0,"x50":1.0,"x95":1.0,"x99":1.02,"ms":11.1}]}];
const MIN_RECALL = 0.9;
const COLORS = ['var(--qi-cat-1)', 'var(--qi-cat-4)', 'var(--qi-cat-3)', 'var(--qi-cat-2)'];
const ORDER = ['slideon', 'granite', 'sparseup', 'splade'];
const PERCENTILES = [
  { key: 'x95', label: 'p95' },
  { key: 'x99', label: 'p99' },
];
const W = 760;
const H = 460;
const M = { l: 64, r: 28, t: 56, b: 64 };

function el(name, attrs, text) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (text != null) n.textContent = text;
  return n;
}

function marker(i, cx, cy, r, attrs) {
  // One shape per model so the lines stay distinguishable without color.
  if (i === 0) return el('rect', { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, ...attrs });
  if (i === 1) return el('path', { d: `M${cx},${cy - r * 1.3}L${cx + r * 1.3},${cy}L${cx},${cy + r * 1.3}L${cx - r * 1.3},${cy}Z`, ...attrs });
  if (i === 2) return el('path', { d: `M${cx},${cy - r * 1.25}L${cx + r * 1.2},${cy + r}L${cx - r * 1.2},${cy + r}Z`, ...attrs });
  return el('circle', { cx, cy, r, ...attrs });
}

const pct = (v) => (v * 100).toFixed(1) + '%';
const times = (v) => v.toFixed(2) + '×';
const cfgLabel = (c) => (c === 'baseline' ? 'full query (no cut)' : 'top ' + c + ' dimensions kept');

export function mount(node) {
  node.classList.add('rs-fig');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-controls">',
    '    <div class="qi-group" role="group" aria-label="Percentile">',
    PERCENTILES.map((p, i) => `<button type="button" class="qi-chip" data-p="${i}" aria-pressed="${i === 0}">${p.label}</button>`).join(''),
    '    </div>',
    '    <span class="qi-hint">hover or focus a point</span>',
    '  </div>',
    `  <svg class="qi-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Recall at 10 against speedup for four sparse models"></svg>`,
    '  <div class="rs-tip" role="status" aria-live="polite"></div>',
    '</div>',
  ].join('\n');

  const svg = node.querySelector('svg');
  const tip = node.querySelector('.rs-tip');
  const chips = [...node.querySelectorAll('[data-p]')];
  let pi = 0;

  const series = ORDER.map((id, i) => {
    const s = DATA.find((d) => d.id === id);
    const pts = s.pts
      .filter((p) => p.recall >= MIN_RECALL)
      .map((p) => ({ ...p, name: s.name, i, order: p.cfg === 'baseline' ? Infinity : Number(p.cfg) }))
      .sort((a, b) => a.order - b.order);
    return { name: s.name, i, pts };
  });
  const all = series.flatMap((s) => s.pts);

  function draw() {
    const key = PERCENTILES[pi].key;
    svg.replaceChildren();
    const yMaxRaw = Math.max(...all.map((d) => d[key])) * 1.08;
    const step = yMaxRaw > 12 ? 4 : yMaxRaw > 6 ? 2 : 1;
    const yMax = Math.ceil(yMaxRaw / step) * step;
    const x = (v) => M.l + ((v - MIN_RECALL) / (1.01 - MIN_RECALL)) * (W - M.l - M.r);
    const y = (v) => H - M.b - (v / yMax) * (H - M.t - M.b);

    for (let v = 0; v <= yMax; v += step) {
      svg.append(el('line', { x1: M.l, x2: W - M.r, y1: y(v), y2: y(v), stroke: 'var(--qi-border)', 'stroke-width': 1 }));
      svg.append(el('text', { x: M.l - 10, y: y(v), dy: '0.35em', 'text-anchor': 'end', class: 'rs-tick' }, v + '×'));
    }
    for (const v of [0.9, 0.92, 0.94, 0.96, 0.98, 1]) {
      svg.append(el('text', { x: x(v), y: H - M.b + 22, 'text-anchor': 'middle', class: 'rs-tick' }, Math.round(v * 100) + '%'));
    }
    svg.append(el('text', { x: (M.l + W - M.r) / 2, y: H - 12, 'text-anchor': 'middle', class: 'rs-axis' }, 'Average recall at 10 (further right is better)'));
    svg.append(el('text', { transform: `translate(18,${(M.t + H - M.b) / 2}) rotate(-90)`, 'text-anchor': 'middle', class: 'rs-axis' }, `Speedup at ${PERCENTILES[pi].label} (higher is faster)`));

    svg.append(el('line', { x1: M.l, x2: W - M.r, y1: y(1), y2: y(1), stroke: 'var(--qi-muted)', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
    svg.append(el('text', { x: M.l + 8, y: y(1) - 8, class: 'rs-tick' }, 'Full query, 1×'));

    let lx = M.l;
    for (const s of series) {
      svg.append(marker(s.i, lx + 6, 24, 6, { fill: COLORS[s.i] }));
      const t = el('text', { x: lx + 20, y: 24, dy: '0.35em', class: 'rs-tick' }, s.name);
      svg.append(t);
      lx += 20 + s.name.length * 9 + 22;
      svg.append(
        el('path', {
          d: s.pts.map((p, j) => (j ? 'L' : 'M') + x(p.recall) + ',' + y(p[key])).join(''),
          fill: 'none', stroke: COLORS[s.i], 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        }),
      );
    }

    const marks = [];
    for (const p of all) {
      const m = marker(p.i, x(p.recall), y(p[key]), 6, { fill: COLORS[p.i], stroke: 'var(--qi-surface)', 'stroke-width': 1.5 });
      svg.append(m);
      marks.push(m);
      // Larger invisible target, focusable so keyboard users can read each point.
      const hit = el('circle', { cx: x(p.recall), cy: y(p[key]), r: 14, fill: 'transparent', tabindex: 0, class: 'rs-hit', 'aria-label': `${p.name}, ${cfgLabel(p.cfg)}: recall ${pct(p.recall)}, speedup ${times(p[key])} at ${PERCENTILES[pi].label}` });
      const on = () => {
        marks.forEach((o) => {
          o.setAttribute('stroke', 'var(--qi-surface)');
          o.setAttribute('stroke-width', 1.5);
        });
        m.setAttribute('stroke', 'var(--qi-fg)');
        m.setAttribute('stroke-width', 3);
        tip.replaceChildren();
        const title = document.createElement('div');
        title.className = 'rs-tip__title';
        title.textContent = `${p.name}: ${cfgLabel(p.cfg)}`;
        tip.append(title);
        for (const [k, v] of [
          ['Recall, average', pct(p.recall)],
          ['Recall, median query', pct(p.recall_p50)],
          ['Speedup p50', times(p.x50)],
          ['Speedup p95', times(p.x95)],
          ['Speedup p99', times(p.x99)],
          ['Median time', p.ms.toFixed(2) + ' ms'],
        ]) {
          const row = document.createElement('div');
          row.className = 'rs-tip__row';
          const a = document.createElement('span');
          a.className = 'rs-tip__k';
          a.textContent = k;
          const b = document.createElement('span');
          b.className = 'rs-tip__v';
          b.textContent = v;
          row.append(a, b);
          tip.append(row);
        }
        tip.classList.add('is-on');
        // Place the box in the plot, above the point, or below it when there is no room.
        const sr = svg.getBoundingClientRect();
        const nr = node.getBoundingClientRect();
        const k = sr.width / W;
        const px = sr.left - nr.left + x(p.recall) * k;
        const py = sr.top - nr.top + y(p[key]) * k;
        const left = Math.max(4, Math.min(px - tip.offsetWidth / 2, nr.width - tip.offsetWidth - 4));
        const above = py - tip.offsetHeight - 14;
        tip.style.left = left + 'px';
        tip.style.top = (above >= 4 ? above : py + 16) + 'px';
      };
      const off = () => {
        m.setAttribute('stroke', 'var(--qi-surface)');
        m.setAttribute('stroke-width', 1.5);
        tip.classList.remove('is-on');
      };
      hit.addEventListener('pointerenter', on);
      hit.addEventListener('pointerdown', on);
      hit.addEventListener('focus', on);
      hit.addEventListener('pointerleave', off);
      hit.addEventListener('blur', off);
      svg.append(hit);
    }
    tip.classList.remove('is-on');
  }

  chips.forEach((c) =>
    c.addEventListener('click', () => {
      pi = Number(c.dataset.p);
      chips.forEach((o) => o.setAttribute('aria-pressed', String(o === c)));
      draw();
    }),
  );
  draw();
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
