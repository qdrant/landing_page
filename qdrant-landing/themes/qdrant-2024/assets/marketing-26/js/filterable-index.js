/**
 * <qd-filterable-index>: checkbox filters, a search, and a grid or list toggle over the cards the server rendered
 * (partials/marketing-26/sections/filterable-index.html), as the kit's FilterableIndex.
 *
 * Without this script every card shows and the controls stay hidden. With it (data-enhanced):
 *   - options in one group widen the results (any of them), groups narrow them (all groups), and the search matches
 *     name and title; the count follows, in a polite live region;
 *   - the clear buttons (one shown once a filter is on, one in the empty state) clear the filters and the search;
 *   - the view buttons switch the cards between grid and list, with aria-pressed;
 *   - a benchmark's card (data-detail) opens its summary, a modal <dialog>, in place of following its link; the
 *     dialog's Previous and Next step through the entries the filters show, wrapping around, and so do the arrow keys.
 * The controls are native checkboxes, a search input, and buttons, so the keyboard needs nothing more.
 */
class QdFilterableIndex extends HTMLElement {
  connectedCallback() {
    this.boxes = [...this.querySelectorAll('input[type="checkbox"]')];
    this.input = this.querySelector('input[type="search"]');
    this.items = [...this.querySelectorAll('[data-facets]')].map((el) => ({
      el,
      search: el.dataset.search,
      facets: JSON.parse(el.dataset.facets || '{}'),
    }));
    this.list = this.querySelector('ul[data-view]');
    this.count = this.querySelector('[data-count]');
    this.countLabel = this.querySelector('[data-count-label]');
    this.empty = this.querySelector('[data-empty]');
    this.clearButtons = [...this.querySelectorAll('[data-clear]')];
    this.viewButtons = [...this.querySelectorAll('button[data-view]')];

    this.boxes.forEach((box) => box.addEventListener('change', () => this.update()));
    this.input.addEventListener('input', () => this.update());
    this.clearButtons.forEach((button) =>
      button.addEventListener('click', () => {
        const hadFocus = button.contains(document.activeElement);
        this.boxes.forEach((box) => {
          box.checked = false;
        });
        this.input.value = '';
        this.update();
        // The clicked button may hide itself; keep focus in the directory.
        if (hadFocus) this.input.focus();
      })
    );
    this.viewButtons.forEach((button) =>
      button.addEventListener('click', () => {
        this.viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        this.list.dataset.view = button.dataset.view;
      })
    );
    this.setupDetails();
    this.setAttribute('data-enhanced', '');
    this.update();
  }

  setupDetails() {
    this.querySelectorAll('a[data-detail]').forEach((card) => {
      const dialog = this.querySelector(`#${CSS.escape(card.dataset.detail)}`);
      if (!dialog) return;
      card.setAttribute('aria-haspopup', 'dialog');
      card.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        this.open(dialog);
      });
      dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
      dialog.querySelector('[data-prev]')?.addEventListener('click', () => this.step(dialog, -1));
      dialog.querySelector('[data-next]')?.addEventListener('click', () => this.step(dialog, 1));
      dialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') this.step(dialog, 1);
        if (event.key === 'ArrowLeft') this.step(dialog, -1);
      });
      // A click on the backdrop closes it.
      dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
      });
    });
  }

  // The summaries of the cards the filters show, in their order.
  browsable() {
    return [...this.querySelectorAll('a[data-detail]')]
      .filter((card) => !card.closest('[data-facets]')?.hidden)
      .map((card) => this.querySelector(`#${CSS.escape(card.dataset.detail)}`))
      .filter(Boolean);
  }

  open(dialog) {
    const all = this.browsable();
    const at = all.indexOf(dialog);
    const step = dialog.querySelector('[data-step]');
    if (step) step.hidden = all.length < 2;
    const label = dialog.querySelector('[data-at]');
    if (label) label.textContent = `${at + 1} of ${all.length}`;
    if (!dialog.open) dialog.showModal();
  }

  step(dialog, by) {
    const all = this.browsable();
    const at = all.indexOf(dialog);
    if (at < 0 || all.length < 2) return;
    const next = all[(at + by + all.length) % all.length];
    const fromButton = dialog.contains(document.activeElement) && document.activeElement.matches('[data-prev], [data-next]');
    const which = document.activeElement?.matches('[data-prev]') ? '[data-prev]' : '[data-next]';
    dialog.close();
    this.open(next);
    if (fromButton) next.querySelector(which)?.focus();
  }

  update() {
    const query = this.input.value.trim().toLowerCase();
    const selected = {};
    this.boxes.forEach((box) => {
      if (box.checked) (selected[box.name] ??= []).push(box.value);
      box.closest('label')?.toggleAttribute('data-checked', box.checked);
    });
    const groups = Object.entries(selected);

    let shown = 0;
    this.items.forEach(({ el, search, facets }) => {
      const on =
        (!query || search.includes(query)) &&
        groups.every(([group, values]) => values.some((v) => (facets[group] ?? []).includes(v)));
      el.hidden = !on;
      if (on) shown += 1;
    });

    this.count.textContent = String(shown);
    // The count names what it counts, one or many (the kit's 1.6): "1 story", "12 stories".
    this.countLabel.textContent = this.countLabel.dataset[shown === 1 ? 'one' : 'many'];
    this.list.hidden = shown === 0;
    this.empty.hidden = shown > 0;
    // The sidebar's clear button shows once a filter is on, as the kit's.
    this.clearButtons[0].hidden = groups.length === 0;
  }
}

if (!customElements.get('qd-filterable-index')) {
  customElements.define('qd-filterable-index', QdFilterableIndex);
}
