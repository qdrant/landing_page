/*
 * precision-tiers island: the trade-off between cost and recall across the
 * Serverless precision tiers (content/documentation/serverless/architecture.md).
 *
 * Source: qdrant/qdrant-serverless crates/collection-manager/src/planner/vectors.rs
 * and the metering path. Tiers have no price of their own: Serverless bills
 * stored and written bytes, and a lower tier stores and indexes fewer bytes
 * per vector. Full costs the most. The docs publish neither the exact tier
 * configuration nor prices, so the bars only show the order, not to scale.
 *
 * A slider picks the tier. It's drawn in the SVG so the static fallback shows
 * it too, and works with pointer and keyboard (role="slider"). Two
 * compositions: wide, and one for containers narrower than NARROW_PX. Pure
 * SVG + CSS on the shared island design system (island.scss). `figure()` has
 * no DOM dependency, so the static fallback can be generated from it.
 */

const NARROW_PX = 600;

const ORDER = ['low', 'medium', 'high', 'full'];

// Bar lengths as a share of the full bar. Only the order is meaningful.
const TIERS = {
  low: {
    label: 'Low',
    cost: 0.32,
    recall: 0.55,
    text: 'Low keeps the smallest quantized copy in memory and the vectors on disk. It is the cheapest tier, and gives up the most recall.',
  },
  medium: {
    label: 'Medium',
    cost: 0.45,
    recall: 0.72,
    text: 'Medium keeps a smaller quantized copy in memory than High, and the vectors on disk. It is cheaper than High, at some loss of recall.',
  },
  high: {
    label: 'High',
    cost: 0.6,
    recall: 0.88,
    text: 'High, the default, keeps a quantized copy in memory and the vectors on disk. Searches run on the quantized copy, and the best candidates are rescored with the vectors from disk. It costs less than Full, with more recall than Medium.',
  },
  full: {
    label: 'Full',
    cost: 1,
    recall: 1,
    text: 'Full keeps the vectors in memory, with no quantized copy, and searches compare against them directly. It is the most expensive tier, with the highest recall.',
  },
};

const GEOM = {
  wide: { W: 960, H: 232, left: 120, right: 900, labelX: 20 },
  narrow: { W: 480, H: 232, left: 92, right: 440, labelX: 14 },
};

const TRACK_Y = 44;
const ROWS = { cost: 132, recall: 178 }; // bar tops
const BAR_H = 28;

const stopX = (g, i) => g.left + ((g.right - g.left) * i) / (ORDER.length - 1);
const barW = (g, share) => Math.round((g.right - g.left) * share);

function valueText(tier) {
  return `${TIERS[tier].label}${tier === 'high' ? ' (default)' : ''}`;
}

/** SVG markup for one tier in one composition ('wide' or 'narrow'). No DOM needed. */
export function figure(tier = 'high', layout = 'wide', attrs = '') {
  const g = GEOM[layout];
  const t = TIERS[tier];
  const idx = ORDER.indexOf(tier);
  const kx = stopX(g, idx);
  const out = [];

  // Slider: track, filled part, stops, labels, knob.
  out.push(
    `<g class="qi-spt__slider" role="slider" tabindex="0" aria-label="Precision tier" aria-valuemin="0" aria-valuemax="${ORDER.length - 1}" aria-valuenow="${idx}" aria-valuetext="${valueText(tier)}">`,
  );
  out.push(`<rect class="qi-spt__hit" x="${g.left - 24}" y="${TRACK_Y - 24}" width="${g.right - g.left + 48}" height="72"/>`);
  out.push(`<line class="qi-spt__track" x1="${g.left}" y1="${TRACK_Y}" x2="${g.right}" y2="${TRACK_Y}"/>`);
  out.push(`<rect class="qi-spt__fill" x="${g.left}" y="${TRACK_Y - 2}" width="${kx - g.left}" height="4" style="width: ${kx - g.left}px"/>`);
  ORDER.forEach((k, i) => {
    const x = stopX(g, i);
    const hot = k === tier ? ' is-hot' : '';
    out.push(`<circle class="qi-spt__stop${i <= idx ? ' is-on' : ''}" cx="${x}" cy="${TRACK_Y}" r="5"/>`);
    out.push(`<text class="qi-spt__stop-label${hot}" x="${x}" y="${TRACK_Y + 32}" text-anchor="middle">${TIERS[k].label}</text>`);
    if (k === 'high') out.push(`<text class="qi-label" x="${x}" y="${TRACK_Y + 50}" text-anchor="middle">default</text>`);
  });
  out.push(`<circle class="qi-spt__knob" cx="0" cy="${TRACK_Y}" r="10" style="transform: translateX(${kx}px)"/>`);
  out.push('</g>');

  // Bars.
  for (const [key, label] of [
    ['cost', 'cost'],
    ['recall', 'recall'],
  ]) {
    const y = ROWS[key];
    out.push(`<text class="qi-spt__row-label" x="${g.labelX}" y="${y + BAR_H / 2 + 5}">${label}</text>`);
    out.push(`<rect class="qi-spt__slot" x="${g.left}" y="${y}" width="${g.right - g.left}" height="${BAR_H}" rx="5"/>`);
    const w = barW(g, t[key]);
    out.push(
      `<rect class="qi-spt__bar qi-spt__k--${key}" data-bar="${key}" x="${g.left}" y="${y}" width="${w}" height="${BAR_H}" rx="5" style="width: ${w}px"/>`,
    );
  }
  out.push(`<text class="qi-label" x="${g.right}" y="${g.H - 6}" text-anchor="end">not to scale</text>`);

  return `<svg ${attrs} viewBox="0 0 ${g.W} ${g.H}" aria-label="Precision tier ${valueText(tier)}: ${t.text}">${out.join('')}</svg>`;
}

export function mount(node) {
  node.classList.add('qi-spt');
  node.innerHTML = [
    '<div class="qi-fig">',
    '  <div class="qi-spt__stage"></div>',
    '  <p class="qi-status qi-status--3 qi-spt__status" role="status" aria-live="polite"></p>',
    '</div>',
  ].join('');

  const stage = node.querySelector('.qi-spt__stage');
  const statusEl = node.querySelector('.qi-spt__status');
  let tier = 'high';
  let layout = null;

  // Full redraw, used on a layout change. A tier change only updates attributes,
  // so the knob and bars can transition.
  function render() {
    const hadFocus = stage.contains(document.activeElement);
    stage.innerHTML = figure(tier, layout, 'class="qi-svg"');
    const slider = stage.querySelector('.qi-spt__slider');
    bind(slider);
    if (hadFocus) slider.focus();
    statusEl.textContent = TIERS[tier].text;
  }

  function select(next) {
    if (next === tier) return;
    tier = next;
    const g = GEOM[layout];
    const idx = ORDER.indexOf(tier);
    const kx = stopX(g, idx);
    const svg = stage.querySelector('svg');
    const slider = svg.querySelector('.qi-spt__slider');
    slider.setAttribute('aria-valuenow', String(idx));
    slider.setAttribute('aria-valuetext', valueText(tier));
    svg.setAttribute('aria-label', `Precision tier ${valueText(tier)}: ${TIERS[tier].text}`);
    svg.querySelector('.qi-spt__knob').style.transform = `translateX(${kx}px)`;
    const fill = svg.querySelector('.qi-spt__fill');
    fill.setAttribute('width', String(kx - g.left));
    fill.style.width = `${kx - g.left}px`;
    svg.querySelectorAll('.qi-spt__stop').forEach((s, i) => s.classList.toggle('is-on', i <= idx));
    svg.querySelectorAll('.qi-spt__stop-label').forEach((s, i) => s.classList.toggle('is-hot', i === idx));
    svg.querySelectorAll('[data-bar]').forEach((b) => {
      const w = barW(g, TIERS[tier][b.dataset.bar]);
      b.setAttribute('width', String(w));
      b.style.width = `${w}px`;
    });
    statusEl.textContent = TIERS[tier].text;
  }

  function nearest(svg, clientX) {
    const m = svg.getScreenCTM();
    if (!m) return tier;
    const x = (clientX - m.e) / m.a;
    const g = GEOM[layout];
    let best = 0;
    ORDER.forEach((_, i) => {
      if (Math.abs(stopX(g, i) - x) < Math.abs(stopX(g, best) - x)) best = i;
    });
    return ORDER[best];
  }

  function bind(slider) {
    const svg = slider.ownerSVGElement;
    let dragging = false;
    slider.addEventListener('pointerdown', (e) => {
      dragging = true;
      slider.setPointerCapture(e.pointerId);
      slider.focus({ preventScroll: true });
      select(nearest(svg, e.clientX));
      e.preventDefault();
    });
    slider.addEventListener('pointermove', (e) => {
      if (dragging) select(nearest(svg, e.clientX));
    });
    const stop = () => {
      dragging = false;
    };
    slider.addEventListener('pointerup', stop);
    slider.addEventListener('pointercancel', stop);
    slider.addEventListener('keydown', (e) => {
      const i = ORDER.indexOf(tier);
      const to = {
        ArrowLeft: i - 1,
        ArrowDown: i - 1,
        ArrowRight: i + 1,
        ArrowUp: i + 1,
        Home: 0,
        End: ORDER.length - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      select(ORDER[Math.max(0, Math.min(ORDER.length - 1, to))]);
    });
  }

  function onResize() {
    const next = node.clientWidth > 0 && node.clientWidth < NARROW_PX ? 'narrow' : 'wide';
    if (next === layout) return;
    layout = next;
    render();
  }

  onResize();
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(onResize).observe(node);
  node.dispatchEvent(new CustomEvent('island:ready', { bubbles: true }));
}
