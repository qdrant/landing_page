/**
 * <qd-product-card>: one part of a product's UI on its own (partials/marketing-26/lib/product-card.html), the kit's
 * ProductCard (web/visuals/product-frame.tsx, useFit).
 *
 * Scales the part, drawn at data-width, to the card's width (its padding included, as the kit's clientWidth),
 * never over 1 and never under data-min-scale, and gives the box the scaled part's height.
 * Without this script the part shows at its own size.
 */
class QdProductCard extends HTMLElement {
  connectedCallback() {
    this.width = Number(this.dataset.width);
    this.minScale = Number(this.dataset.minScale) || 0.55;
    this.box = this.querySelector('.product-card__box');
    this.inner = this.querySelector('.product-card__part');
    this.observer = new ResizeObserver(() => this.fit());
    this.observer.observe(this);
    this.observer.observe(this.inner);
    this.fit();
    this.dataset.enhanced = '';
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  fit() {
    const scale = Math.max(this.minScale, Math.min(1, this.clientWidth / this.width));
    this.style.setProperty('--product-card-scale', String(scale));
    this.box.style.blockSize = `${this.inner.offsetHeight * scale}px`;
  }
}

if (!customElements.get('qd-product-card')) {
  customElements.define('qd-product-card', QdProductCard);
}
