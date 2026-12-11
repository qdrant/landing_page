/**
 * <qd-benchmark-chart>: the benchmark chart's metric and precision switches
 * (partials/marketing-26/sections/benchmark-chart.html). The server rendered one list of bars per dataset, metric, and
 * precision stop; this shows the list the switches pick, in every dataset's panel, and the footer line for the metric.
 * The dataset tabs are <qd-tabs> (js/tabs.js).
 *
 * Each dataset's panel has its own copy of the switches (radio buttons, so arrow keys come from the browser). A choice
 * in one is mirrored in the others, so switching datasets keeps the metric and the precision, as the kit's chart does.
 * Without this script the switches stay hidden and each dataset shows its first metric at the default precision.
 *
 * The scatter ([data-scatter], lib/benchmark-chart-scatter.html): each dot ([data-places]) moves to its place for the
 * chosen stop, its name with it, and each name takes the first spot beside its dot that overlaps no other name or
 * dot and stays in the plot, the highlighted engine's first (the kit's Scatter, 1.6). A plot is measured when it has
 * a size, so a dataset's names are placed when its tab first shows, and again when the plot resizes.
 */

// Where a name may sit beside its dot, in px from the dot, in the order tried: right, left, then a step further above
// or below on either side, up to four steps (the kit's NAME_SPOTS).
const NAME_SPOTS = [
  { dx: 12, dy: 0, align: 'start' },
  { dx: -12, dy: 0, align: 'end' },
  ...[1, 2, 3, 4].flatMap((step) =>
    [-1, 1].flatMap((up) => [
      { dx: 8, dy: up * 18 * step, align: 'start' },
      { dx: -8, dy: up * 18 * step, align: 'end' },
    ]),
  ),
];
const NAME_HEIGHT = 16;
const hits = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
class QdBenchmarkChart extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-enhanced')) return;
    this.addEventListener('change', (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || !input.dataset.switch) return;
      this.dataset[input.dataset.switch] = input.value;
      this.update();
    });
    this.querySelectorAll('[data-switches]').forEach((el) => {
      el.hidden = false;
    });
    if (typeof ResizeObserver !== 'undefined') {
      this.resizes = new ResizeObserver((entries) => entries.forEach((entry) => this.placeNames(entry.target)));
      this.querySelectorAll('[data-plot]').forEach((plot) => this.resizes.observe(plot));
    }
    this.update();
    this.setAttribute('data-enhanced', '');
  }

  update() {
    const { metric, precision } = this.dataset;
    this.querySelectorAll('input[data-switch]').forEach((input) => {
      input.checked = input.value === this.dataset[input.dataset.switch];
    });
    this.querySelectorAll('[data-bars]').forEach((list) => {
      list.hidden = !(list.dataset.metric === metric && list.dataset.precision === precision);
    });
    this.querySelectorAll('[data-reading]').forEach((line) => {
      line.hidden = line.dataset.metric !== metric;
    });
    this.querySelectorAll('[data-plot]').forEach((plot) => {
      plot.querySelectorAll('[data-places]').forEach((dot) => {
        const at = JSON.parse(dot.dataset.places)[precision];
        const name = plot.querySelector(`[data-name="${dot.dataset.engine}"]`);
        [dot, name].forEach((el) => {
          if (!el) return;
          el.hidden = !at;
          if (at) {
            el.style.left = `${at[0]}%`;
            el.style.bottom = `${at[1]}%`;
          }
        });
      });
      this.placeNames(plot);
    });
  }

  disconnectedCallback() {
    this.resizes?.disconnect();
  }

  // The kit's placement: names in order (the highlight first, then by RPS, highest first), each at the first spot that
  // fits, in px on the measured plot; the dots' final places, not where a transition has them now.
  placeNames(plot) {
    const width = plot.clientWidth;
    const height = plot.clientHeight;
    if (!width || !height) return;
    const { precision } = this.dataset;
    const points = [...plot.querySelectorAll('[data-places]')]
      .map((dot) => ({ dot, at: JSON.parse(dot.dataset.places)[precision] }))
      .filter((p) => p.at)
      .map(({ dot, at }) => ({
        on: dot.hasAttribute('data-highlight'),
        name: plot.querySelector(`[data-name="${dot.dataset.engine}"]`),
        px: (at[0] / 100) * width,
        py: (1 - at[1] / 100) * height,
        rps: at[1],
      }))
      .sort((a, b) => (a.on ? -1 : b.on ? 1 : b.rps - a.rps));
    const dots = points.map(({ px, py }) => ({ x0: px - 7, x1: px + 7, y0: py - 7, y1: py + 7 }));
    const taken = [];
    points.forEach((p, i) => {
      if (!p.name) return;
      const w = p.name.offsetWidth || p.name.textContent.length * 6.8;
      const boxOf = (s) => {
        const x0 = s.align === 'start' ? p.px + s.dx : p.px + s.dx - w;
        return { x0, x1: x0 + w, y0: p.py + s.dy - NAME_HEIGHT / 2, y1: p.py + s.dy + NAME_HEIGHT / 2 };
      };
      const fits = (b) =>
        b.x0 >= 0 &&
        b.x1 <= width &&
        b.y0 >= 0 &&
        b.y1 <= height &&
        !taken.some((t) => hits(t, b)) &&
        !dots.some((d, j) => j !== i && hits(d, b));
      const spot = NAME_SPOTS.find((s) => fits(boxOf(s))) ?? NAME_SPOTS[p.px > width / 2 ? 1 : 0];
      taken.push(boxOf(spot));
      p.name.style.transform = `translate(calc(${spot.align === 'end' ? '-100%' : '0%'} + ${spot.dx}px), calc(50% + ${spot.dy}px))`;
    });
  }
}

if (!customElements.get('qd-benchmark-chart')) {
  customElements.define('qd-benchmark-chart', QdBenchmarkChart);
}
