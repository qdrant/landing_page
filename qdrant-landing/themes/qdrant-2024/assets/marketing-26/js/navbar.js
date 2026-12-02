/**
 * <qd-mega-menu>: the navbar's menus from lg (partials/marketing-26/sections/navbar.html).
 *
 * Enhances markup the server rendered: each .navbar__item with a .navbar__trigger button and a .navbar__panel.
 * Without this script the panels open on hover and focus (CSS). With it:
 *   - a click on a trigger opens or closes its panel; a pointer resting on a menu opens it, leaving closes it;
 *   - one panel is open at a time;
 *   - Escape closes the panel and returns focus to its trigger;
 *   - a click outside, or focus moving out of the menu, closes it;
 *   - aria-expanded follows the state (the disclosure pattern, not role="menu").
 * The phone sheet needs no script: it is a popover.
 */
const OPEN_DELAY = 80;
const CLOSE_DELAY = 150;

class QdMegaMenu extends HTMLElement {
  connectedCallback() {
    this.items = [...this.querySelectorAll('.navbar__item')].filter((item) =>
      item.querySelector(':scope > .navbar__panel'),
    );
    this.timer = undefined;

    for (const item of this.items) {
      const trigger = item.querySelector(':scope > .navbar__trigger');
      trigger.addEventListener('click', () => {
        clearTimeout(this.timer);
        this.toggle(item, !item.hasAttribute('data-open'));
      });
      item.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.toggle(item, true), this.openItem() ? 0 : OPEN_DELAY);
      });
      item.addEventListener('pointerleave', (event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.toggle(item, false), CLOSE_DELAY);
      });
    }

    this.onKeydown = (event) => {
      if (event.key !== 'Escape') return;
      // A second navbar on the page (the catalog's) leaves an Escape pressed inside another menu to that menu.
      const owner = event.target.closest?.('qd-mega-menu');
      if (owner && owner !== this) return;
      const open = this.openItem();
      if (!open) return;
      this.toggle(open, false);
      open.querySelector(':scope > .navbar__trigger').focus();
    };
    this.onPointerdown = (event) => {
      if (!this.contains(event.target)) this.closeAll();
    };
    this.onFocusout = (event) => {
      if (event.relatedTarget && !this.contains(event.relatedTarget)) this.closeAll();
    };
    document.addEventListener('keydown', this.onKeydown);
    document.addEventListener('pointerdown', this.onPointerdown);
    this.addEventListener('focusout', this.onFocusout);

    this.setAttribute('data-enhanced', '');
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
    document.removeEventListener('keydown', this.onKeydown);
    document.removeEventListener('pointerdown', this.onPointerdown);
    this.removeEventListener('focusout', this.onFocusout);
  }

  openItem() {
    return this.items.find((item) => item.hasAttribute('data-open'));
  }

  toggle(item, open) {
    for (const other of this.items) {
      const isOpen = other === item && open;
      other.toggleAttribute('data-open', isOpen);
      other.querySelector(':scope > .navbar__trigger').setAttribute('aria-expanded', String(isOpen));
    }
  }

  closeAll() {
    for (const item of this.items) this.toggle(item, false);
  }
}

if (!customElements.get('qd-mega-menu')) {
  customElements.define('qd-mega-menu', QdMegaMenu);
}
