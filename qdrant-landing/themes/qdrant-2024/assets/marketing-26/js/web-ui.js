/**
 * <qd-web-ui>: the Qdrant Web UI's interactions (partials/marketing-26/lib/web-ui-app.html), as the kit's product
 * library has them (product/web-ui/app.tsx):
 * - moves between the collection screen and the collections screen: the back button and the Collections menu item
 *   open the collections; a row (click or Enter) opens its collection. Focus follows to the new screen.
 * - the graph: a point under the pointer grows, a line joins it to the open point, and a tooltip names it.
 * - copies the payload (the JSON as shown) and the vector, and says "Copied" for 1.5s.
 * - reports the height its screen needs (`qd-hug`) to the browser window around it.
 */
class QdWebUi extends HTMLElement {
  connectedCallback() {
    this.screens = [...this.querySelectorAll('[data-screen]')].filter((el) => el !== this);
    this.header = this.querySelector('.web-ui__header');
    this.status = this.querySelector('[role="status"]');
    this.titleEl = this.querySelector('[data-collection-title]');

    this.addEventListener('click', (event) => {
      const go = event.target.closest('[data-go]');
      if (go && this.contains(go)) this.go(go.dataset.go, go.dataset.collection);
      const copy = event.target.closest('[data-copy]');
      if (copy && this.contains(copy)) this.copy(copy);
    });
    this.addEventListener('keydown', (event) => {
      const row = event.target.closest('tr[data-go]');
      if (!row || event.key !== 'Enter') return;
      // Otherwise Enter's default action lands on the back button that focus moves to, and goes straight back.
      event.preventDefault();
      this.go(row.dataset.go, row.dataset.collection);
    });

    this.setUpGraph();
    this.observer = new ResizeObserver(() => this.hug());
    for (const el of [this.header, ...this.screens]) if (el) this.observer.observe(el);
    this.hug();
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  go(screen, collection) {
    const target = this.screens.find((el) => el.dataset.screen === screen);
    if (!target) return;
    if (collection && this.titleEl) {
      this.titleEl.textContent = collection;
      target.setAttribute('aria-label', `Collection ${collection}`);
    }
    for (const el of this.screens) el.hidden = el !== target;
    this.dataset.screen = screen;
    // Focus follows: the back button on a collection, the row of the collection we came from on the list.
    const from = this.titleEl?.textContent;
    const focus =
      screen === 'collection'
        ? target.querySelector('[data-go="collections"]')
        : target.querySelector(`tr[data-collection="${CSS.escape(from ?? '')}"]`) ?? target.querySelector('tr[data-go]');
    focus?.focus({ preventScroll: true });
    this.hug();
  }

  hug() {
    const screen = this.screens.find((el) => !el.hidden);
    if (!screen) return;
    const height = (this.header?.offsetHeight ?? 0) + screen.offsetHeight;
    this.dispatchEvent(new CustomEvent('qd-hug', { bubbles: true, detail: { height } }));
  }

  setUpGraph() {
    const svg = this.querySelector('.web-ui__graph-svg');
    if (!svg) return;
    const link = svg.querySelector('.web-ui__graph-link');
    const open = svg.querySelector('.web-ui__graph-open');
    const tip = this.querySelector('.web-ui__tooltip');
    const show = (dot) => {
      const x = Number(dot.getAttribute('cx'));
      const y = Number(dot.getAttribute('cy'));
      dot.dataset.hover = '';
      if (dot !== open) {
        link.setAttribute('x2', String(x));
        link.setAttribute('y2', String(y));
        // The attribute, not the property: an SVG element may not have `hidden`.
        link.removeAttribute('hidden');
      }
      // As the kit places it: by the point's place in the viewBox, over the graph's box.
      tip.textContent = `Point ${dot.dataset.id}`;
      tip.style.left = `${((x + 220) / 440) * 100}%`;
      tip.style.top = `${((y + 200) / 400) * 100}%`;
      tip.hidden = false;
    };
    const hide = (dot) => {
      delete dot.dataset.hover;
      link.setAttribute('hidden', '');
      tip.hidden = true;
    };
    svg.addEventListener('pointerover', (event) => {
      if (event.target instanceof SVGCircleElement && event.target.dataset.id) show(event.target);
    });
    svg.addEventListener('pointerout', (event) => {
      if (event.target instanceof SVGCircleElement && event.target.dataset.id) hide(event.target);
    });
  }

  copy(button) {
    const what = button.dataset.copy;
    const text = what === 'payload' ? this.querySelector('.web-ui__json')?.textContent ?? '' : '[…]';
    navigator.clipboard?.writeText(text).catch(() => {});
    const label = button.querySelector('span');
    // The original label, kept once, so a second click within the 1.5s doesn't keep "Copied".
    button.originalLabel ??= { aria: button.getAttribute('aria-label'), text: label?.textContent };
    const before = button.originalLabel;
    if (label) label.textContent = 'Copied';
    else button.setAttribute('aria-label', 'Copied');
    if (this.status) this.status.textContent = 'Copied';
    clearTimeout(button.copyTimer);
    button.copyTimer = setTimeout(() => {
      if (label) label.textContent = before.text;
      else if (before.aria) button.setAttribute('aria-label', before.aria);
      if (this.status) this.status.textContent = '';
    }, 1500);
  }
}

if (!customElements.get('qd-web-ui')) {
  customElements.define('qd-web-ui', QdWebUi);
}
