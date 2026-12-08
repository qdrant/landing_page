/**
 * <qd-mega-menu>: the navbar's menus from lg (partials/marketing-26/sections/navbar.html).
 *
 * Enhances markup the server rendered: each .navbar__item with a .navbar__trigger button and a .navbar__panel.
 * Without this script the panels open on hover and focus (CSS). With it:
 *   - a click on a trigger opens or closes its panel; a pointer resting on a menu opens it, leaving closes it; a
 *     click on a menu the pointer just opened keeps it open (Base UI's stickIfOpen, the kit's NavigationMenu);
 *   - one panel is open at a time;
 *   - Escape closes the panel and returns focus to its trigger;
 *   - a click outside, or focus moving out of the menu, closes it;
 *   - aria-expanded follows the state (the disclosure pattern, not role="menu").
 *
 * The phone menu (.navbar__sheet) is a modal <dialog> opened and closed by invoker commands (commandfor,
 * command="show-modal" and "close"), so the browser keeps focus inside, makes the page inert, closes it on Escape,
 * and returns focus to the menu button. This module stands in for the commands in browsers without them, closes
 * the menu when the window grows to lg (where it isn't shown), and after a link to a part of the same page.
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
        const open = item.hasAttribute('data-open');
        if (open && this.hovered === item) {
          this.hovered = null;
          return;
        }
        this.toggle(item, !open);
      });
      item.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'mouse') return;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => {
          if (!item.hasAttribute('data-open')) this.hovered = item;
          this.toggle(item, true);
        }, this.openItem() ? 0 : OPEN_DELAY);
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
    if (!open || this.hovered !== item) this.hovered = null;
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

const sheets = document.querySelectorAll('dialog.navbar__sheet');

// Invoker commands (Baseline 2025): a click on a button with commandfor runs its command on the dialog.
if (!('command' in HTMLButtonElement.prototype)) {
  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('button[commandfor]');
    if (!button) return;
    const dialog = document.getElementById(button.getAttribute('commandfor'));
    if (!(dialog instanceof HTMLDialogElement)) return;
    const command = button.getAttribute('command');
    if (command === 'show-modal' && !dialog.open) dialog.showModal();
    else if (command === 'close' && dialog.open) dialog.close();
  });
}

const wide = window.matchMedia('(width >= 1024px)');
wide.addEventListener('change', () => {
  if (wide.matches) sheets.forEach((dialog) => dialog.open && dialog.close());
});

for (const dialog of sheets) {
  dialog.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || link.origin !== location.origin || link.pathname !== location.pathname || !link.hash) return;
    dialog.close();
  });
}
