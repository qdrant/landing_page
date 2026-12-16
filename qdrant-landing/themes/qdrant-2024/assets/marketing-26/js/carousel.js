/**
 * <qd-carousel>: Previous and Next for a scroll-snap row of slides (partials/marketing-26/sections/carousel.html),
 * as the design system's Carousel with loop on (web/pages/edge.tsx): Next on the last slide goes back to the first.
 * The slides that aren't shown are inert, so Tab and a screen reader's virtual cursor stay on the one in view.
 * Without the script the row still scrolls and swipes, every slide reachable. No autoplay.
 */
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

class QdCarousel extends HTMLElement {
  connectedCallback() {
    this.track = this.querySelector('.carousel__track');
    this.slides = [...this.querySelectorAll('.carousel__slide')];
    const controls = this.querySelector('[data-arrow-buttons]');
    if (!this.track || this.slides.length < 2 || !controls) return;
    controls.hidden = false;
    controls.addEventListener('click', (event) => {
      const button = event.target.closest('[data-step]');
      if (button) this.go(this.current() + Number(button.dataset.step));
    });
    this.track.addEventListener('keydown', (event) => {
      if (event.target !== this.track) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); this.go(this.current() + 1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); this.go(this.current() - 1); }
    });
    let timer;
    this.track.addEventListener('scroll', () => {
      clearTimeout(timer);
      timer = setTimeout(() => this.mark(), 80);
    }, { passive: true });
    this.mark();
  }

  // The distance from one slide to the next: a slide's width and the gap.
  step() {
    return this.slides[1].offsetLeft - this.slides[0].offsetLeft;
  }

  current() {
    return Math.min(this.slides.length - 1, Math.max(0, Math.round(this.track.scrollLeft / this.step())));
  }

  go(index) {
    const n = this.slides.length;
    this.track.scrollTo({
      left: (((index % n) + n) % n) * this.step(),
      behavior: reduced.matches ? 'auto' : 'smooth',
    });
  }

  mark() {
    const shown = this.current();
    this.slides.forEach((slide, i) => { slide.inert = i !== shown; });
  }
}

if (!customElements.get('qd-carousel')) customElements.define('qd-carousel', QdCarousel);
