/**
 * <qd-anchor-nav>: the anchor nav's behavior (partials/marketing-26/sections/anchor-nav.html), from the kit's
 * web/sections/anchor-nav.tsx and web/lib/smooth-scroll.ts.
 *
 *   - Scroll-spy: the part in the top part of the screen marks its tab (aria-current="location").
 *   - A click marks its tab at once and scrolls to the part with an ease (ease-in-out quart, 600 to 1100ms by
 *     distance), stopping just under the nav; the tabs don't follow the scroll on the way. The reader's own
 *     scroll (wheel, touch, keys) stops it. Reduced motion jumps straight there.
 *   - The active tab stays in view when the tab row scrolls sideways (phones).
 *   - The list fades at its right edge while more links sit past it (data-more): its scrollbar is hidden, so the fade
 *     is the cue that it scrolls (the kit, responsiveness check, 2026-12-15).
 * Without this script the links jump to their parts (CSS scroll-margin keeps them clear of the nav).
 */
const ease = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

let cancelScroll = null;

function smoothScrollTo(target, offset) {
  cancelScroll?.();
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const from = window.scrollY;
  const to = Math.max(0, Math.min(max, from + target.getBoundingClientRect().top - offset));
  const distance = to - from;
  if (Math.abs(distance) < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.scrollTo(0, to);
    return Promise.resolve();
  }
  const duration = Math.min(1100, Math.max(600, 400 + Math.abs(distance) * 0.25));
  return new Promise((resolve) => {
    let frame = 0;
    const events = ['wheel', 'touchstart', 'keydown'];
    const stop = () => {
      cancelAnimationFrame(frame);
      events.forEach((e) => window.removeEventListener(e, stop));
      cancelScroll = null;
      resolve();
    };
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    cancelScroll = stop;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      window.scrollTo(0, from + distance * ease(t));
      if (t < 1) frame = requestAnimationFrame(step);
      else stop();
    };
    frame = requestAnimationFrame(step);
  });
}

class QdAnchorNav extends HTMLElement {
  connectedCallback() {
    this.links = [...this.querySelectorAll('a[href^="#"]')];
    this.list = this.querySelector('ul');
    this.bar = this.closest('section');
    this.jumping = false;

    for (const link of this.links) {
      link.addEventListener('click', (event) => this.go(event, link));
    }

    if (this.list) {
      const list = this.list;
      const check = () => list.toggleAttribute('data-more', list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
      check();
      this.resize = new ResizeObserver(check);
      this.resize.observe(list);
      list.addEventListener('scroll', check, { passive: true });
    }

    const targets = this.links
      .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
      .filter(Boolean);
    if (targets.length) {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (this.jumping) return;
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]) this.mark(`#${visible[0].target.id}`);
        },
        { rootMargin: '-20% 0px -70% 0px' },
      );
      targets.forEach((el) => this.observer.observe(el));
    }
  }

  disconnectedCallback() {
    this.observer?.disconnect();
    this.resize?.disconnect();
  }

  mark(hash) {
    let active;
    for (const link of this.links) {
      const on = link.hash === hash;
      if (on) {
        link.setAttribute('aria-current', 'location');
        active = link;
      } else {
        link.removeAttribute('aria-current');
      }
    }
    // Keep the active tab in view when the list scrolls sideways.
    if (active && this.list) {
      const left = active.offsetLeft;
      const right = left + active.offsetWidth;
      if (left < this.list.scrollLeft) this.list.scrollLeft = left;
      else if (right > this.list.scrollLeft + this.list.clientWidth) this.list.scrollLeft = right - this.list.clientWidth;
    }
  }

  go(event, link) {
    this.mark(link.hash);
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    // Stop under the nav: its own height plus where it sticks, and a little air.
    const top = this.bar ? parseFloat(getComputedStyle(this.bar).top) || 0 : 0;
    const offset = (this.bar ? top + this.bar.offsetHeight : 0) + 32;
    this.jumping = true;
    history.pushState(null, '', link.hash);
    smoothScrollTo(target, offset).then(() => {
      this.jumping = false;
      // Move focus to the part for keyboard and screen reader users, without scrolling again.
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  }
}

if (!customElements.get('qd-anchor-nav')) {
  customElements.define('qd-anchor-nav', QdAnchorNav);
}
