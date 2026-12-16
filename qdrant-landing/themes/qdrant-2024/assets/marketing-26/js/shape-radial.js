/**
 * <qd-shape-radial data-def="...">: the kit's ShapeHero (web/visuals/home-relaunch.tsx), ported by hand
 * (partials/marketing-26/visuals/shape-radial.html renders the first preset). This script steps through the presets
 * every 7.5s (the kit's CYCLE, useCycle) until the reader picks one, and eases the shape to each in 900ms with a slow
 * start and stop (ease-in-out cubic, the kit's useTween). The presets are the ARIA tabs pattern: arrow keys move and
 * select. Nothing moves for reduced motion: the shape jumps to a picked preset. It also keeps the axis labels 10px on
 * screen at any width, as the kit does (labelSize, from the drawing's width): the drawing scales with its box, so their
 * size in its own units grows as it narrows.
 */
const CYCLE = 7500;
const TWEEN = 900;
const C = 180;
const R = 132;
// The drawing's width in its own units (the viewBox, -40 0 440 360) and the labels' size on screen.
const WIDE = 440;
const LABEL = 10;

const corner = (i, n, r) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
  return [C + r * Math.cos(a), C + r * Math.sin(a)];
};
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

class QdShapeRadial extends HTMLElement {
  connectedCallback() {
    if (this.def) return;
    this.def = JSON.parse(this.dataset.def);
    this.area = this.querySelector('[data-shape-area]');
    this.dots = [...this.querySelectorAll('[data-shape-value]')];
    this.config = this.querySelector('[data-shape-config]');
    this.label = this.querySelector('[data-shape-label]');
    this.tabs = [...this.querySelectorAll('[role="tab"]')];
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.index = 0;
    this.values = this.def.presets[0].values.map(Number);

    const svg = this.label;
    if (svg) {
      this.resize = new ResizeObserver(() => {
        if (svg.clientWidth) svg.style.setProperty('--shape-label-size', `${((LABEL * WIDE) / svg.clientWidth).toFixed(2)}px`);
      });
      this.resize.observe(svg);
    }

    this.tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => this.pick(i));
      tab.addEventListener('keydown', (event) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const to = (this.index + step + this.tabs.length) % this.tabs.length;
        this.pick(to);
        this.tabs[to].focus();
      });
    });
    if (!this.still && this.def.presets.length > 1) {
      this.timer = setInterval(() => this.show((this.index + 1) % this.def.presets.length), CYCLE);
    }
  }

  disconnectedCallback() {
    clearInterval(this.timer);
    cancelAnimationFrame(this.frame);
    this.resize?.disconnect();
    this.def = null;
  }

  // A pick holds the cycle.
  pick(i) {
    clearInterval(this.timer);
    this.show(i);
  }

  show(i) {
    this.index = i;
    const preset = this.def.presets[i];
    this.tabs.forEach((tab, k) => {
      tab.setAttribute('aria-selected', String(k === i));
      tab.tabIndex = k === i ? 0 : -1;
    });
    this.config.replaceChildren(
      ...(preset.config ?? []).map((line) => {
        const span = document.createElement('span');
        span.className = 'shape-radial__config-line';
        span.textContent = line;
        return span;
      }),
    );
    this.label?.setAttribute('aria-label', `A hexagon of ${this.def.axes.join(', ')}, reshaped for ${preset.name.toLowerCase()}`);
    this.tween(preset.values.map(Number));
  }

  tween(target) {
    cancelAnimationFrame(this.frame);
    const begin = this.values;
    if (this.still) {
      this.draw(target);
      return;
    }
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / TWEEN);
      const e = ease(t);
      this.draw(target.map((v, k) => begin[k] + (v - begin[k]) * e));
      if (t < 1) this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  draw(values) {
    this.values = values;
    const n = values.length;
    const points = values.map((v, i) => corner(i, n, R * v));
    this.area.setAttribute('points', points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' '));
    this.dots.forEach((dot, i) => {
      dot.setAttribute('x', (points[i][0] - 3).toFixed(2));
      dot.setAttribute('y', (points[i][1] - 3).toFixed(2));
    });
  }
}

if (!customElements.get('qd-shape-radial')) {
  customElements.define('qd-shape-radial', QdShapeRadial);
}
