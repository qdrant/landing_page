/**
 * <qd-tabs>: the ARIA tabs pattern over markup the server rendered (partials/marketing/sections/feature-tabs.html).
 *
 * Without this script every panel shows, one after the other. With it (data-enhanced):
 *   - one panel shows at a time; the others get `hidden`;
 *   - clicking a tab selects it; arrow keys move between tabs and select (automatic activation), Home and End jump
 *     to the first and last; only the selected tab is in the Tab order (roving tabindex);
 *   - aria-selected follows the state; an element marked data-tabs-title shows the selected panel's data-title
 *     (the window layout's title bar);
 *   - each panel is focusable (tabindex 0, as Base UI's Tabs.Panel), so Tab from the tab list reaches the shown
 *     panel even when it holds nothing focusable, like a diagram; hidden panels leave the Tab order with `hidden`;
 *   - every selection sends a qd-tabs-select event ({ detail: { index } }) from this element, for a stage that
 *     follows the tabs (js/diagram-stages.js).
 *
 * Opt-in, from the feature tabs' params (the kit's FeatureTabs, 2026-12-15):
 *   - data-autoplay="ms": the tabs advance on their own, with a progress line on the active tab (in its
 *     [data-tabs-progress] slot, or the tab itself; "line" lays it over the row's hairline), pause while the pointer
 *     is over this element, and stop for good once the reader picks one. The line always fills from left to right,
 *     1px (the kit, 2026-12-15: its countdown option, a shrinking line, is gone). data-autoplay-delay="ms" holds every
 *     tab unlit (data-waiting) before the first one lights up. Still, with no wait, for reduced motion.
 *   - a tab with data-anchor (an item's `id`) is selected when the address's #fragment names it, on load and on
 *     hashchange, and the section scrolls into view.
 *   - a stepper (the section's [data-tabs-stepper]: a "N / M" counter and arrow buttons, components/arrow-buttons.html)
 *     steps to the previous and next tab, looping, with each button named after the tab it goes to.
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
      tab.addEventListener('click', () => this.pick(i));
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
        this.pick(to);
        this.tabs[to].focus();
      });
    });

    // The stepper sits in the section's heading, outside this element.
    const stepper = this.closest('section')?.querySelector('[data-tabs-stepper]');
    if (stepper) {
      this.counter = stepper.querySelector('[data-tabs-counter]');
      this.steps = [...stepper.querySelectorAll('[data-step]')];
      this.steps.forEach((button) =>
        button.addEventListener('click', () => this.pick(this.step(Number(button.dataset.step)))),
      );
      stepper.hidden = false;
      stepper.querySelector('[data-arrow-buttons]')?.removeAttribute('hidden');
    }

    const start = Math.max(0, this.tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
    this.select(start);
    this.setAttribute('data-enhanced', '');
    this.autoplay();

    // A link to one tab (#multivectors: an item's `id`, data-anchor on its tab) has no element to land on, since
    // the panel is hidden: select the tab, as a reader's pick, and scroll to the section, on load and on hashchange
    // (the kit's FeatureTabs 1.15, kit ea9c44b, which took this from here).
    // It scrolls smoothly on a hash change, unless the reader prefers reduced motion, and at once on load.
    const anchor = (smooth) => {
      const id = decodeURIComponent(location.hash.slice(1));
      const index = id ? this.tabs.findIndex((tab) => tab.dataset.anchor === id) : -1;
      if (index < 0) return;
      this.pick(index);
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      (this.closest('section') ?? this).scrollIntoView({ block: 'start', behavior: smooth && !still ? 'smooth' : 'auto' });
    };
    this.anchored = () => anchor(true);
    addEventListener('hashchange', this.anchored);
    anchor(false);
  }

  disconnectedCallback() {
    clearTimeout(this.timer);
    clearTimeout(this.wait);
    removeEventListener('hashchange', this.anchored);
  }

  // The tab `by` steps from the selected one, looping.
  step(by) {
    return (this.index + by + this.tabs.length) % this.tabs.length;
  }

  // The reader picked a tab: it holds, and the autoplay stops for good.
  pick(index) {
    this.held = true;
    this.select(index);
    this.update();
  }

  autoplay() {
    this.ms = Number(this.dataset.autoplay) || 0;
    if (!this.ms || this.tabs.length < 2) return;
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.addEventListener('pointerenter', () => {
      this.hover = true;
      this.update();
    });
    this.addEventListener('pointerleave', () => {
      this.hover = false;
      this.update();
    });
    const delay = Number(this.dataset.autoplayDelay) || 0;
    if (delay && !this.still) {
      this.toggleAttribute('data-waiting', true);
      this.wait = setTimeout(() => {
        this.removeAttribute('data-waiting');
        this.update();
      }, delay);
      return;
    }
    this.update();
  }

  // Runs or stops the autoplay's timer and the progress line on the active tab.
  update() {
    if (!this.ms) return;
    if (this.held) {
      clearTimeout(this.wait);
      this.removeAttribute('data-waiting');
    }
    const playing = !this.held && !this.hover && !this.still && !this.hasAttribute('data-waiting');
    clearTimeout(this.timer);
    this.progress?.remove();
    this.progress = null;
    this.toggleAttribute('data-playing', playing);
    if (!playing) return;
    const tab = this.tabs[this.index];
    const slot = [...tab.querySelectorAll('[data-tabs-progress]')][0] ?? tab;
    const bar = document.createElement('span');
    bar.setAttribute('aria-hidden', 'true');
    bar.className = 'web-tab-progress feature-tabs__progress';
    if (slot.dataset.tabsProgress === 'line') bar.classList.add('web-tab-progress--line');
    bar.style.animationDuration = `${this.ms}ms`;
    slot.append(bar);
    this.progress = bar;
    this.timer = setTimeout(() => {
      this.select(this.step(1));
      this.update();
    }, this.ms);
  }

  select(index) {
    // Tabs may share one panel (a stage that follows them), which then always shows.
    const shown = this.panels[index];
    this.tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      if (this.panels[i]) this.panels[i].hidden = this.panels[i] !== shown;
    });
    if (this.titleEl && this.panels[index]?.dataset.title) this.titleEl.textContent = this.panels[index].dataset.title;
    this.index = index;
    if (this.counter) this.counter.textContent = `${index + 1} / ${this.tabs.length}`;
    this.steps?.forEach((button) => {
      const to = this.tabs[this.step(Number(button.dataset.step))];
      const name = to?.dataset.tabName ?? to?.textContent.trim();
      button.setAttribute('aria-label', `${Number(button.dataset.step) < 0 ? 'Previous' : 'Next'}: ${name}`);
    });
    this.dispatchEvent(new CustomEvent('qd-tabs-select', { detail: { index } }));
  }
}

if (!customElements.get('qd-tabs')) {
  customElements.define('qd-tabs', QdTabs);
}
