/**
 * <qd-filterable-index>: checkbox filters, a search, and a grid or list toggle over the cards the server rendered
 * (partials/marketing-26/sections/filterable-index.html), as the kit's FilterableIndex.
 *
 * Without this script every card shows and the controls stay hidden. With it (data-enhanced):
 *   - options in one group widen the results (any of them), groups narrow them (all groups), and the search matches
 *     name and title; the count follows, in a polite live region;
 *   - the filters, the search (q), and a sort other than the default live in the URL (replaceState, so the back
 *     button leaves the page):
 *     a link to a filtered view opens it, and reload, back, and forward bring it back. A group's old name
 *     (data-alias) and comma lists still work, for links shared from the old page (?company_size=1-50&sort=name-asc);
 *   - the clear buttons (one shown once a filter is on, one in the empty state) clear the filters and the search;
 *   - the view buttons switch the cards between grid and list, with aria-pressed;
 *   - each folded group (a <details>) shows how many of its options are on beside its name;
 *   - with sorts (data-sorts, the kit's 1.9), the cards are put in the chosen order: by name, or by a filter group's
 *     option order, then the name, entries without the facet last; the first sort applies on load. From lg the
 *     toolbar's menu (a native popover with menuitemradio buttons, the design system's DropdownMenu) picks it, with the
 *     arrow keys, Home and End, and closes on a choice; below lg the sheet's radio buttons do. Both name the sort in
 *     use;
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
    // A group's old name to its id.
    this.alias = Object.fromEntries([...this.querySelectorAll('fieldset[data-alias]')].map((set) => [set.dataset.alias, set.querySelector('input').name]));

    this.boxes.forEach((box) => box.addEventListener('change', () => this.update()));
    this.input.addEventListener('input', () => this.update());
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
    this.setupSort();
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
    if (this.sorts.length === 0) return;
    // The sort's id, a group's old name taken: ?sort=company_size-asc is size-asc. Unknown or none, the default.
    const [field, dir] = (params.get('sort') ?? '').split(/-(?=(?:asc|desc)$)/);
    const id = `${this.alias[field] ?? field}-${dir}`;
    this.sortBy(this.sorts.some((s) => s.id === id) ? id : this.sorts[0].id, false);
  }

  // The URL from the controls; other parameters stay. Safari throws when a page calls replaceState more than 100
  // times in 10 seconds (a held Backspace in the search can), so a refused write never breaks the directory: it is
  // tried again once things are quiet, with the controls as they are then.
  write() {
    clearTimeout(this.retry);
    try {
      this.writeNow();
    } catch {
      this.retry = setTimeout(() => {
        try {
          this.writeNow();
        } catch {
          // Still refused: the directory works, its URL is behind until the next change.
        }
      }, 1000);
    }
  }

  writeNow() {
    const url = new URL(window.location.href);
    const names = new Set(this.boxes.map((box) => box.name));
    [...names, ...Object.keys(this.alias), 'q', 'sort'].forEach((key) => url.searchParams.delete(key));
    this.boxes.forEach((box) => {
      if (box.checked) url.searchParams.append(box.name, box.value);
    });
    if (this.input.value.trim()) url.searchParams.set('q', this.input.value.trim());
    if (this.current && this.current !== this.sorts[0]?.id) url.searchParams.set('sort', this.current);
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url);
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

  setupSort() {
    this.sorts = JSON.parse(this.dataset.sorts || '[]');
    if (this.sorts.length === 0) return;
    // Each group's options in their order, from the checkboxes.
    this.optionOrder = {};
    this.boxes.forEach((box) => (this.optionOrder[box.name] ??= []).push(box.value));
    this.sortRadios = [...this.querySelectorAll('input[type="radio"]')];
    this.sortRadios.forEach((radio) => radio.addEventListener('change', () => radio.checked && this.sortBy(radio.value)));

    const open = this.querySelector('[data-sort-open]');
    const menu = this.querySelector('[data-sort-menu]');
    if (open && menu) {
      this.sortItems = [...menu.querySelectorAll('[data-sort]')];
      const place = () => {
        const box = open.getBoundingClientRect();
        menu.style.insetBlockStart = `${box.bottom + 4}px`;
        menu.style.insetInlineStart = `${Math.max(8, box.right - menu.offsetWidth)}px`;
      };
      open.addEventListener('click', () => menu.togglePopover());
      menu.addEventListener('toggle', (event) => {
        const shown = event.newState === 'open';
        open.setAttribute('aria-expanded', String(shown));
        if (shown) {
          place();
          (this.sortItems.find((item) => item.getAttribute('aria-checked') === 'true') ?? this.sortItems[0]).focus({ preventScroll: true });
        } else if (menu.contains(document.activeElement) || document.activeElement === document.body) {
          open.focus();
        }
      });
      // It stays under its button while the page scrolls or the window resizes, as the kit's menu does.
      const follow = () => menu.matches(':popover-open') && place();
      addEventListener('resize', follow);
      addEventListener('scroll', follow, { passive: true });
      this.sortItems.forEach((item) =>
        item.addEventListener('click', () => {
          this.sortBy(item.dataset.sort);
          menu.hidePopover();
        })
      );
      menu.addEventListener('keydown', (event) => {
        const at = this.sortItems.indexOf(document.activeElement);
        const last = this.sortItems.length - 1;
        const to = { ArrowDown: at < last ? at + 1 : 0, ArrowUp: at > 0 ? at - 1 : last, Home: 0, End: last }[event.key];
        if (to !== undefined) {
          event.preventDefault();
          this.sortItems[to].focus({ preventScroll: true });
        }
        if (event.key === 'Tab') menu.hidePopover();
      });
    }
  }

  // Puts the cards in the order of sort `id`, has both controls name it, and, unless `write` is false (when the URL
  // set it), keeps it in the URL.
  sortBy(id, write = true) {
    const sort = this.sorts.find((s) => s.id === id);
    if (!sort) return;
    this.current = id;
    const sign = sort.order === 'desc' ? -1 : 1;
    const byName = (a, b) => a.el.dataset.name.localeCompare(b.el.dataset.name, 'en', { sensitivity: 'base' });
    const order = this.optionOrder[sort.by] ?? [];
    const rank = (item) => {
      const i = order.indexOf(item.facets[sort.by]?.[0] ?? '');
      return i < 0 ? Infinity : i;
    };
    const sorted = [...this.items].sort((a, b) => {
      if (sort.by === 'name') return sign * byName(a, b);
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra === Infinity ? 1 : rb === Infinity ? -1 : sign * (ra - rb);
      return byName(a, b);
    });
    this.list.append(...sorted.map((item) => item.el));
    // Both controls name the sort in use.
    this.querySelectorAll('[data-sort-current]').forEach((el) => {
      el.textContent = sort.label;
    });
    this.sortItems?.forEach((item) => item.setAttribute('aria-checked', String(item.dataset.sort === id)));
    this.sortRadios.forEach((radio) => {
      radio.checked = radio.value === id;
      radio.closest('label')?.toggleAttribute('data-checked', radio.checked);
    });
    if (write) this.write();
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
    // Each folded group says how many of its options are on.
    this.querySelectorAll('.filterable-index__groups details').forEach((group) => {
      const on = group.querySelectorAll('input[type="checkbox"]:checked').length;
      const badge = group.querySelector('[data-group-on]');
      if (!badge) return;
      badge.hidden = on === 0;
      badge.textContent = String(on);
      badge.setAttribute('aria-label', `${on} on`);
    });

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
    // The sheet: the button says how many filters are on, Clear waits for something to clear, and the closing button
    // says how many results it shows.
    const active = this.boxes.filter((box) => box.checked).length;
    const label = this.sheetOpen?.querySelector('span');
    if (label) label.textContent = active > 0 ? `${this.sheetOpen.dataset.title} (${active})` : this.sheetOpen.dataset.title;
    if (this.sheetClear) this.sheetClear.disabled = active === 0 && !query;
    const count = this.sheetCount?.querySelector('span');
    if (count) count.textContent = `Show ${shown} ${this.countLabel.dataset[shown === 1 ? 'one' : 'many']}`;
    // Last, after the page shows the result.
    this.write();
  }
}

if (!customElements.get('qd-filterable-index')) {
  customElements.define('qd-filterable-index', QdFilterableIndex);
}
