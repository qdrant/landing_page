/**
 * <qd-clean-cut>: a frame that cuts a product screen cleanly (the kit's web/visuals/clean-cut.ts, 2026-12-01): its
 * right and bottom edges never slice a control, and the cut fades into the frame's surface. The element is the frame;
 * the child marked data-cut-box is the clipped view of the app, whose first child is the app itself. Used by the
 * Resilience page's console visuals (partials/marketing-26/visuals/console-cluster-setup.html,
 * console-cluster-overview.html, console-create-cluster.html), as the kit's ProductInset and ConsoleClusterSetup.
 * With data-start="<anchor>", the screen opens at the part marked data-anchor="<anchor>", 24px under its top (the
 * product route's focus and scrollToAnchor in the kit's product/lib/route.tsx): its scroll box (data-cc-scroll) is
 * scrolled there before the cut is measured.
 * Without the script the screen is cut by the frame's edge, and shows from its top.
 */
import { cleanCut } from './lib/clean-cut.js';

class QdCleanCut extends HTMLElement {
  connectedCallback() {
    const box = this.querySelector('[data-cut-box]');
    const start = this.dataset.start;
    if (start) this.scrollTo(start);
    if (box) this.cleanup = cleanCut(box, this);
  }

  scrollTo(anchor) {
    const root = this.querySelector('[data-cc-scroll]');
    const target = root?.querySelector(`[data-anchor="${anchor}"]`);
    if (!target) return;
    let top = 0;
    for (let el = target; el && el !== root && root.contains(el); el = el.offsetParent) top += el.offsetTop;
    root.scrollTop = Math.max(0, top - 24);
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-clean-cut')) {
  customElements.define('qd-clean-cut', QdCleanCut);
}
