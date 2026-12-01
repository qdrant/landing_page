/**
 * <qd-tabs>: the ARIA tabs pattern over markup the server rendered (partials/marketing-26/sections/feature-tabs.html).
 *
 * Without this script every panel shows, one after the other. With it (data-enhanced):
 *   - one panel shows at a time; the others get `hidden`;
 *   - clicking a tab selects it; arrow keys move between tabs and select (automatic activation), Home and End jump
 *     to the first and last; only the selected tab is in the Tab order (roving tabindex);
 *   - aria-selected follows the state; an element marked data-tabs-title shows the selected panel's data-title
 *     (the window layout's title bar);
 *   - each panel is focusable (tabindex 0, as Base UI's Tabs.Panel), so Tab from the tab list reaches the shown
 *     panel even when it holds nothing focusable, like a diagram; hidden panels leave the Tab order with `hidden`.
 */
class QdTabs extends HTMLElement {
  connectedCallback() {
    // Its own tab list only: a visual inside a panel (the Web UI) may have tabs of its own.
    const own = (el) => el.closest('qd-tabs') === this;
    const list = [...this.querySelectorAll('[role="tablist"]')].find(own);
    this.tabs = list ? [...list.querySelectorAll('[role="tab"]')].filter(own) : [];
    this.panels = this.tabs.map((tab) => this.querySelector(`#${CSS.escape(tab.getAttribute('aria-controls'))}`));
    this.titleEl = [...this.querySelectorAll('[data-tabs-title]')].find(own) ?? null;
    this.panels.forEach((panel) => {
      if (panel) panel.tabIndex = 0;
    });
    const vertical = list?.getAttribute('aria-orientation') === 'vertical';

    this.tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => this.select(i));
      tab.addEventListener('keydown', (event) => {
        const next = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
        let to = null;
        if (next && (vertical ? ['ArrowDown', 'ArrowUp'] : ['ArrowLeft', 'ArrowRight']).includes(event.key)) {
          to = (i + next + this.tabs.length) % this.tabs.length;
        } else if (event.key === 'Home') {
          to = 0;
        } else if (event.key === 'End') {
          to = this.tabs.length - 1;
        }
        if (to === null) return;
        event.preventDefault();
        this.select(to);
        this.tabs[to].focus();
      });
    });

    const start = Math.max(0, this.tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
    this.select(start);
    this.setAttribute('data-enhanced', '');
  }

  select(index) {
    this.tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (this.panels[i]) this.panels[i].hidden = !on;
    });
    if (this.titleEl && this.panels[index]?.dataset.title) this.titleEl.textContent = this.panels[index].dataset.title;
  }
}

if (!customElements.get('qd-tabs')) {
  customElements.define('qd-tabs', QdTabs);
}
