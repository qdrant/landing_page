/**
 * <qd-clean-cut>: a frame that cuts a product screen cleanly (the kit's web/visuals/clean-cut.ts, 2026-12-01): its
 * right and bottom edges never slice a control, and the cut fades into the frame's surface. The element is the frame;
 * the child marked data-cut-box is the clipped view of the app, whose first child is the app itself. Used by the
 * Resilience page's console visuals (partials/marketing-26/visuals/console-cluster-setup.html,
 * console-cluster-overview.html, console-create-cluster.html), as the kit's ProductInset and ConsoleClusterSetup.
 * Without the script the screen is cut by the frame's edge, as before.
 */
import { cleanCut } from './lib/clean-cut.js';

class QdCleanCut extends HTMLElement {
  connectedCallback() {
    const box = this.querySelector('[data-cut-box]');
    if (box) this.cleanup = cleanCut(box, this);
  }

  disconnectedCallback() {
    this.cleanup?.();
  }
}

if (!customElements.get('qd-clean-cut')) {
  customElements.define('qd-clean-cut', QdCleanCut);
}
