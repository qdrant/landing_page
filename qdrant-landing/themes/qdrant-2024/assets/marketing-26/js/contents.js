/**
 * <qd-contents>: "On this page" beside a post (partials/marketing-26/sections/article.html), the kit's Contents
 * (web/sections/article.tsx): marks the heading nearest the top of the screen with aria-current="location", which
 * the CSS draws in indigo. The links work without it.
 */
class QdContents extends HTMLElement {
  connectedCallback() {
    this.links = [...this.querySelectorAll('a[href^="#"]')];
    const targets = this.links
      .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
      .filter(Boolean);
    if (!targets.length || typeof IntersectionObserver === 'undefined') return;
    this.mark(targets[0].id);
    this.observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) this.mark(visible[0].target.id);
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    targets.forEach((target) => this.observer.observe(target));
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  mark(id) {
    for (const link of this.links) {
      if (decodeURIComponent(link.hash.slice(1)) === id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
}

if (!customElements.get('qd-contents')) {
  customElements.define('qd-contents', QdContents);
}
