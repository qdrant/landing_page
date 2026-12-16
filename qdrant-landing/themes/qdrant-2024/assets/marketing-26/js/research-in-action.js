/**
 * <qd-research-in-action>: the loops of the vector search page's research figures
 * (partials/marketing-26/visuals/research-in-action.html, ported by hand from the kit's web/visuals/home-relaunch.tsx).
 *
 * - Every element with data-loop runs those keyframes as a Web Animation, forever, with the timing in data-timing
 *   (the kit's useLoop).
 * - Gridstore's blocks ([data-blocks]) free and refill every 1.4s: each tick the next write takes the oldest free block
 *   and an update or delete frees another, so three blocks stay free (the kit's GS_SEQ and useCycle).
 *
 * Nothing runs for reduced motion: the figures show their measured, held state, as the server rendered them.
 */
const GS_SEQ = [2, 6, 11, 4, 9, 14, 0, 7, 12];
const GS_TICK = 1400;

class QdResearchInAction extends HTMLElement {
  connectedCallback() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.animations = [...this.querySelectorAll('[data-loop]')].map((el) =>
      el.animate(JSON.parse(el.dataset.loop), { iterations: Infinity, ...JSON.parse(el.dataset.timing ?? '{}') }),
    );
    const blocks = this.querySelector('[data-blocks]');
    if (blocks) {
      const cells = [...blocks.querySelectorAll('.in-action__cell')];
      const bits = [...blocks.querySelectorAll('.in-action__bit')];
      let t = 0;
      this.timer = setInterval(() => {
        t = (t + 1) % GS_SEQ.length;
        const free = new Set([0, 1, 2].map((k) => GS_SEQ[(t + k) % GS_SEQ.length]));
        cells.forEach((cell, i) => {
          cell.toggleAttribute('data-free', free.has(i));
          bits[i].textContent = free.has(i) ? '0' : '1';
        });
      }, GS_TICK);
    }
  }

  disconnectedCallback() {
    this.animations?.forEach((a) => a.cancel());
    clearInterval(this.timer);
  }
}

if (!customElements.get('qd-research-in-action')) {
  customElements.define('qd-research-in-action', QdResearchInAction);
}
