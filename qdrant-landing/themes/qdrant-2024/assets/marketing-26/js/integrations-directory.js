/**
 * <qd-integrations-directory>: category tabs and a search over the integration cards the server rendered
 * (partials/marketing-26/sections/integrations-directory.html), as the kit's IntegrationsDirectory.
 *
 * Without this script every card shows, grouped by category, and the toolbar stays hidden. With it (data-enhanced):
 *   - the tabs follow the ARIA tabs pattern: click or arrow keys select (automatic activation), Home and End jump,
 *     only the selected tab is in the Tab order, and the one results panel is labeled by the selected tab;
 *   - the cards stay grouped under their category's heading and count in every view: All shows every category, a
 *     tab its own, a search the categories it matches (the kit, design lead, 2026-12-05; a flat grid until then);
 *   - the search matches name, line, and category, as you type; each tab's count follows it;
 *   - the selected tab and its count, or the empty text, are announced through the polite live region.
 */
class QdIntegrationsDirectory extends HTMLElement {
  connectedCallback() {
    this.tabs = [...this.querySelectorAll('[role="tab"]')];
    this.panel = this.querySelector('[role="tabpanel"]');
    this.items = [...this.querySelectorAll('[data-search]')];
    this.groups = [...this.querySelectorAll('[data-group]')];
    this.empty = this.querySelector('[data-empty]');
    this.status = this.querySelector('[data-status]');
    this.input = this.querySelector('input[type="search"]');
    this.panel.tabIndex = 0;
    this.active = 0;

    this.tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => this.select(i));
      tab.addEventListener('keydown', (event) => {
        const to = {
          ArrowRight: (i + 1) % this.tabs.length,
          ArrowLeft: (i - 1 + this.tabs.length) % this.tabs.length,
          Home: 0,
          End: this.tabs.length - 1,
        }[event.key];
        if (to === undefined) return;
        event.preventDefault();
        this.select(to);
        this.tabs[to].focus();
      });
    });
    this.input.addEventListener('input', () => this.update(true));
    this.setAttribute('data-enhanced', '');
    this.update(false);
  }

  select(index) {
    this.active = index;
    this.tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    this.panel.setAttribute('aria-labelledby', this.tabs[index].id);
    this.tabs[index].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    this.update(true);
  }

  update(announce) {
    const query = this.input.value.trim().toLowerCase();
    const category = this.tabs[this.active].dataset.category;
    const matches = (item) => !query || item.dataset.search.includes(query);

    // Counts per tab follow the search, as the kit's.
    this.tabs.forEach((tab) => {
      const c = tab.dataset.category;
      const n = this.items.filter((item) => (!c || item.dataset.category === c) && matches(item)).length;
      tab.querySelector('[data-count]').textContent = String(n);
    });

    let shown = 0;
    this.items.forEach((item) => {
      const on = (!category || item.dataset.category === category) && matches(item);
      item.hidden = !on;
      if (on) shown += 1;
    });
    this.groups.forEach((group) => {
      const n = group.querySelectorAll('[data-search]:not([hidden])').length;
      group.hidden = n === 0;
      const count = group.querySelector('[data-group-count]');
      if (count) count.textContent = String(n);
    });
    this.empty.hidden = shown > 0;

    if (announce) {
      // After a pause in typing, so a screen reader hears one result, not one per key.
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        const tab = this.tabs[this.active];
        this.status.textContent = shown > 0 ? tab.textContent.replace(/\s+/g, ' ').trim() : this.empty.textContent.trim();
      }, 400);
    }
  }
}

if (!customElements.get('qd-integrations-directory')) {
  customElements.define('qd-integrations-directory', QdIntegrationsDirectory);
}
