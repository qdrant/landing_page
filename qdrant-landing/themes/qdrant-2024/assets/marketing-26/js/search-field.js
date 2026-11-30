/**
 * <qd-search-field section="blog" partition="...">: opens the site's search dialog, the qdrant-page-search widget
 * (lib/vendor/page-search.js, results from search.qdrant.tech), from the kit's search field
 * (partials/marketing-26/components/search-field.html). The dialog's look is css/components/search-field.css.
 *
 * The widget builds its dialog without a dialog's semantics and leaves focus where it was, so this adds them when
 * it opens (its qdrModalShow and qdrModalHide events): role="dialog" with a name, aria-modal, focus to its input,
 * the rest of the page inert, Tab kept inside, and focus back on the field when it closes. Escape and a click
 * outside close it (the widget's own). "/" opens it when focus is not in a text field, as on the old pages.
 */
import '../../lib/vendor/page-search.js';

let started = false;
let opener = null;

function modal() {
  return document.getElementById('searchModal');
}

function onShow() {
  const dialog = modal();
  if (!dialog) return;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', 'Search');
  dialog.removeAttribute('aria-hidden');
  for (const el of document.body.children) {
    if (el !== dialog && !el.matches('script')) el.inert = true;
  }
  requestAnimationFrame(() => dialog.querySelector('.qdr-search__input')?.focus());
}

function onHide() {
  const dialog = modal();
  dialog?.setAttribute('aria-hidden', 'true');
  for (const el of document.body.children) el.inert = false;
  opener?.focus();
  opener = null;
}

// Keeps Tab and Shift+Tab inside the open dialog.
function trapTab(event) {
  const dialog = modal();
  if (event.key !== 'Tab' || !dialog?.classList.contains('active')) return;
  const items = [...dialog.querySelectorAll('input, button, a[href]')].filter((el) => el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

class QdSearchField extends HTMLElement {
  connectedCallback() {
    this.box = this.querySelector('[data-target="#searchModal"]');
    this.box?.addEventListener('click', () => {
      opener = this.box;
    });
    // One widget per page: the first field starts it, with its section; the widget finds every field's button.
    if (started || typeof window.initQdrantSearch !== 'function') return;
    started = true;
    window.initQdrantSearch({
      searchApiUrl: 'https://search.qdrant.tech/api/search',
      section: this.getAttribute('section') || 'blog',
      partition: this.getAttribute('partition') || null,
    });
    document.addEventListener('qdrModalShow', onShow);
    document.addEventListener('qdrModalHide', onHide);
    document.addEventListener('keydown', trapTab);
    document.addEventListener('keydown', (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (modal()?.classList.contains('active')) return;
      event.preventDefault();
      this.box?.click();
    });
  }
}

if (!customElements.get('qd-search-field')) {
  customElements.define('qd-search-field', QdSearchField);
}
