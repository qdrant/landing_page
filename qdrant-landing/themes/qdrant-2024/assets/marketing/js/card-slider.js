/**
 * <qd-card-slider>: the arrow buttons (components/arrow-buttons.html) for a row of cards that slides (the kit's
 * Slider in web/lib/card-slider.tsx): each moves the row one card at a time and turns off at its end. A touch swipe or
 * a trackpad moves it too, snapping to a card. Without the script the buttons stay hidden and the row still scrolls.
 */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

class QdCardSlider extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('.card-slider__track');
    this.buttons = this.querySelector('[data-arrow-buttons]');
    if (!this.track || !this.buttons) return;
    this.buttons.hidden = false;
    this.previous = this.buttons.querySelector('[data-step="-1"]');
    this.next = this.buttons.querySelector('[data-step="1"]');
    this.buttons.addEventListener('click', (event) => {
      const button = event.target.closest('[data-step]');
      if (button) this.go(Number(button.dataset.step));
    });
    const update = () => this.update();
    this.track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(this.track);
    update();
  }

  go(dir) {
    const card = this.track.firstElementChild;
    if (!card) return;
    const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
    this.track.scrollBy({ left: dir * (card.offsetWidth + gap), behavior: reduced.matches ? 'auto' : 'smooth' });
  }

  update() {
    const { scrollLeft, clientWidth, scrollWidth } = this.track;
    this.previous.disabled = scrollLeft <= 1;
    this.next.disabled = scrollLeft + clientWidth >= scrollWidth - 1;
  }
}

if (!customElements.get('qd-card-slider')) customElements.define('qd-card-slider', QdCardSlider);
