/**
 * <qd-filterable-index>: checkbox filters, a search, and a grid or list toggle over the cards the server rendered
 * (partials/marketing-26/sections/filterable-index.html), as the kit's FilterableIndex.
 *
 * Without this script every card shows and the controls stay hidden. With it (data-enhanced):
 *   - options in one group widen the results (any of them), groups narrow them (all groups), and the search matches
 *     name and title; the count follows, in a polite live region;
 *   - the Sort select, where the section has one, orders the cards by name or by a group, in its options' order;
 *   - the filters, the search (q), and the sort live in the URL (replaceState, so the back button leaves the page):
 *     a link to a filtered view opens it, and reload, back, and forward bring it back. A group's old name
 *     (data-alias) and comma lists still work, for links shared from the old page (?company_size=1-50&sort=name-asc);
 *   - the clear buttons (one shown once a filter is on, one in the empty state) clear the filters and the search;
 *   - the view buttons switch the cards between grid and list, with aria-pressed;
 *   - below lg the Filters button opens the filters in a sheet from the bottom (a modal <dialog>, the kit's 1.8): the
 *     groups move into it while it's open and back when it closes, so there is one set of checkboxes; the button
 *     says how many are on, the sheet's Clear is disabled while nothing is, and its "Show N results" closes it. The
 *     sheet closes when the window widens to lg, where the filters sit beside the results;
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
    this.sort = this.querySelector('select[data-sort]');
    // A group's old name to its id.
    this.alias = Object.fromEntries([...this.querySelectorAll('fieldset[data-alias]')].map((set) => [set.dataset.alias, set.querySelector('input').name]));

    this.boxes.forEach((box) => box.addEventListener('change', () => this.update()));
    this.input.addEventListener('input', () => this.update());
    this.sort?.addEventListener('change', () => this.update());
    window.addEventListener('popstate', () => {
      this.read();
      this.update();
    });
    this.clearButtons.forEach((button) =>
      button.addEventListener('click', () => {
        const hadFocus = button.contains(document.activeElement);
        this.boxes.forEach((box) => {
          box.checked = false;
        });
        this.input.value = '';
        if (this.sort) this.sort.value = '';
        this.update();
        // The clicked button may hide or disable itself; keep focus in the directory (in the sheet, on its first
        // option).
        if (hadFocus) (button.closest('dialog')?.querySelector('input') ?? this.input).focus();
      })
    );
    this.viewButtons.forEach((button) =>
      button.addEventListener('click', () => {
        this.viewButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        this.list.dataset.view = button.dataset.view;
      })
    );
    this.setupDetails();
    this.setupSheet();
    this.setAttribute('data-enhanced', '');
    this.read();
    this.update();
  }

  // The controls from the URL.
  read() {
    const params = new URLSearchParams(window.location.search);
    const chosen = {};
    for (const [key, value] of params) (chosen[this.alias[key] ?? key] ??= []).push(...value.split(',').map((v) => v.trim()));
    this.boxes.forEach((box) => {
      box.checked = (chosen[box.name] ?? []).includes(box.value);
    });
    this.input.value = params.get('q') ?? '';
    if (!this.sort) return;
    const [field, dir] = (params.get('sort') ?? '').split(/-(?=(?:asc|desc)$)/);
    const value = `${this.alias[field] ?? field}-${dir}`;
    this.sort.value = [...this.sort.options].some((option) => option.value === value) ? value : '';
  }

  // The URL from the controls; other parameters stay.
  write() {
    const url = new URL(window.location.href);
    const names = new Set(this.boxes.map((box) => box.name));
    [...names, ...Object.keys(this.alias), 'q', 'sort'].forEach((key) => url.searchParams.delete(key));
    this.boxes.forEach((box) => {
      if (box.checked) url.searchParams.append(box.name, box.value);
    });
    if (this.input.value.trim()) url.searchParams.set('q', this.input.value.trim());
    if (this.sort?.value) url.searchParams.set('sort', this.sort.value);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
  }

  // The cards in the chosen order: by name, or by a group, in the order of its options; ties keep the page's order.
  order() {
    const [field, dir] = this.sort.value.split('-');
    const rank = Object.fromEntries(this.boxes.filter((box) => box.name === field).map((box, i) => [box.value, i]));
    const key = ({ el, facets }) => (field === 'name' ? el.dataset.name : (rank[facets[field]?.[0]] ?? Infinity));
    const sorted = field
      ? [...this.items].sort((a, b) => (dir === 'desc' ? -1 : 1) * (field === 'name' ? key(a).localeCompare(key(b)) : key(a) - key(b) || 0))
      : this.items;
    sorted.forEach(({ el }) => this.list.append(el));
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

  setupSheet() {
    this.sheet = this.querySelector('[data-sheet]');
    this.sheetOpen = this.querySelector('[data-sheet-open]');
    this.sheetCount = this.querySelector('[data-sheet-count]');
    this.sheetClear = this.querySelector('[data-clear-sheet]');
    this.groups = this.querySelector('.filterable-index__groups');
    if (!this.sheet || !this.sheetOpen || !this.groups) return;
    const home = this.groups.parentElement;
    const body = this.sheet.querySelector('[data-sheet-body]');
    this.sheetOpen.addEventListener('click', () => {
      body.append(this.groups);
      this.sheet.showModal();
    });
    this.sheet.addEventListener('close', () => {
      home.append(this.groups);
      this.sheetOpen.focus();
    });
    this.sheet.querySelectorAll('[data-sheet-close]').forEach((button) => button.addEventListener('click', () => this.sheet.close()));
    // A click on the backdrop closes it.
    this.sheet.addEventListener('click', (event) => {
      if (event.target === this.sheet) this.sheet.close();
    });
    window.matchMedia('(width >= 1024px)').addEventListener('change', (event) => {
      if (event.matches && this.sheet.open) this.sheet.close();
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

    if (this.sort) this.order();
    this.write();
    this.count.textContent = String(shown);
    // The count names what it counts, one or many (the kit's 1.6): "1 story", "12 stories".
    this.countLabel.textContent = this.countLabel.dataset[shown === 1 ? 'one' : 'many'];
    this.list.hidden = shown === 0;
    this.empty.hidden = shown > 0;
    // The sidebar's clear button shows once a filter is on, as the kit's.
    this.clearButtons[0].hidden = groups.length === 0 && !this.sort?.value;
    // The sheet: the button says how many filters are on, Clear waits for something to clear, and the closing button
    // says how many results it shows.
    const active = this.boxes.filter((box) => box.checked).length;
    const label = this.sheetOpen?.querySelector('span');
    if (label) label.textContent = active > 0 ? `${this.sheetOpen.dataset.title} (${active})` : this.sheetOpen.dataset.title;
    if (this.sheetClear) this.sheetClear.disabled = active === 0 && !query;
    const count = this.sheetCount?.querySelector('span');
    if (count) count.textContent = `Show ${shown} ${this.countLabel.dataset[shown === 1 ? 'one' : 'many']}`;
  }
}

if (!customElements.get('qd-filterable-index')) {
  customElements.define('qd-filterable-index', QdFilterableIndex);
}
