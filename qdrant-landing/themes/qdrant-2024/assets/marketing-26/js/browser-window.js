/**
 * <qd-browser-window>: a product screen in a browser window (partials/marketing-26/lib/browser-window.html), the kit's
 * BrowserWindow (web/visuals/browser-window.tsx, chrome "glass", the decided frame since 2026-12-01).
 *
 * - Scales the window to its column, up to data-max-width, never under data-min-scale; under it (a phone) it keeps
 *   that scale and runs past the column to the screen's right edge. The glass's 4px sides are on the page, so they
 *   come off the column's width before the app is fitted (the kit's fit()).
 * - Keeps its size: the frame is data-height tall whatever the app shows (the kit's "A product screen keeps its size",
 *   2026-12-01, which replaced hugging the screen).
 * Without this script the CSS shows the window at a scale per screen width.
 */
const SIDE = 4; // the glass's sides, px on the page (the kit's chromes.glass.side, 4px since 2026-12-03)

class QdBrowserWindow extends HTMLElement {
  connectedCallback() {
    this.frameWidth = Number(this.dataset.width);
    this.minScale = Number(this.dataset.minScale) || 0.5;
    this.maxWidth = Number(this.dataset.maxWidth) || this.frameWidth + 24;
    this.observer = new ResizeObserver(() => this.fit());
    this.observer.observe(this);
    this.onResize = () => this.fit();
    window.addEventListener('resize', this.onResize);
    this.fit();
    this.dataset.enhanced = '';
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    window.removeEventListener('resize', this.onResize);
  }

  fit() {
    const fits = (Math.min(this.maxWidth, this.clientWidth) - SIDE * 2) / this.frameWidth;
    // Only a phone keeps the window at its smallest scale and lets it run off the screen's right edge. From 768px it
    // fits its column, however small that makes it, so it never covers the rail or cuts a control at the screen's
    // edge (the kit, the review, 2026-12-10).
    const phone = document.documentElement.clientWidth < 768;
    const scale = phone ? Math.max(this.minScale, fits) : fits;
    const bleed =
      phone && fits < this.minScale
        ? Math.max(0, document.documentElement.clientWidth - this.getBoundingClientRect().right)
        : 0;
    this.style.setProperty('--browser-window-scale', String(scale));
    this.style.setProperty('--browser-window-bleed', `${bleed}px`);
  }
}

if (!customElements.get('qd-browser-window')) {
  customElements.define('qd-browser-window', QdBrowserWindow);
}
