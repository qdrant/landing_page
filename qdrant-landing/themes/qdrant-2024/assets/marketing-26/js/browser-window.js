/**
 * <qd-browser-window>: a product screen in a browser window (partials/marketing-26/lib/browser-window.html), the kit's
 * BrowserWindow (web/visuals/browser-window.tsx, chrome "plate").
 *
 * - Scales the window to its column, up to data-max-width, never under data-min-scale; under it (a phone) it keeps
 *   that scale and runs past the column to the screen's right edge.
 * - Hugs the app: the app reports the height its screen needs with a bubbling `qd-hug` event ({ detail: { height } },
 *   in the app's own px); the window ends just under it, up to data-height. A longer screen is cut there and fades.
 * Without this script the CSS shows the window at a scale per screen width and its full height.
 */
class QdBrowserWindow extends HTMLElement {
  connectedCallback() {
    this.frameWidth = Number(this.dataset.width);
    this.height = Number(this.dataset.height);
    this.bar = Number(this.dataset.bar);
    this.minScale = Number(this.dataset.minScale) || 0.5;
    this.maxWidth = Number(this.dataset.maxWidth) || this.frameWidth;
    this.clip = this.querySelector('.browser-window__clip');
    this.screen = undefined;
    this.onHug = (event) => {
      event.stopPropagation();
      this.screen = event.detail?.height;
      this.fit();
    };
    this.addEventListener('qd-hug', this.onHug);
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
    this.removeEventListener('qd-hug', this.onHug);
  }

  fit() {
    const fits = Math.min(this.maxWidth / this.frameWidth, this.clientWidth / this.frameWidth);
    const scale = Math.max(this.minScale, fits);
    const bleed =
      fits < this.minScale
        ? Math.max(0, document.documentElement.clientWidth - this.getBoundingClientRect().right)
        : 0;
    const cut = this.screen === undefined || this.screen > this.height;
    const frameHeight = (cut ? this.height : this.screen) + this.bar;
    this.style.setProperty('--browser-window-scale', String(scale));
    this.style.setProperty('--browser-window-frame-height', `${frameHeight}px`);
    this.style.setProperty('--browser-window-bleed', `${bleed}px`);
    this.toggleAttribute('data-cut', cut);
  }
}

if (!customElements.get('qd-browser-window')) {
  customElements.define('qd-browser-window', QdBrowserWindow);
}
