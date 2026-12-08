/**
 * Code blocks in several languages, on marketing-26 pages: the old design's language switcher
 * (assets/lib/code-blocks/lang-switcher.js) in the new look.
 *
 * - Consecutive code blocks (figure.code-block[data-lang], _markup/render-codeblock.html) are one example in several
 *   languages. They are joined into one plate, <qd-code-group>, with a tab per language on its bar, named as each
 *   block's title bar names its language. A block on its own stays as it is, except inside a
 *   code-snippet shortcode, where even one language gets its tab, as before.
 * - Choosing a language shows it in every group on the page that has it, and is remembered in localStorage under
 *   `preferred-lang`, the key the documentation uses, so the choice carries across the site.
 * - <qd-code-snippet> (_shortcodes/code-snippet.html) switches between deployment types (Qdrant Server, Edge,
 *   Serverless) with its pills; only the chosen type's code shows.
 * - Tabs follow the ARIA tabs pattern: arrow keys move and select, Home and End jump, only the selected tab is in the
 *   Tab order, and each panel is focusable.
 *
 * Without this script every block shows on its own, with its title bar, and every deployment type with its name.
 */

const STORAGE_KEY = 'preferred-lang';
const groups = [];
let counter = 0;

function savedLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function saveLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* Storage blocked: the choice still applies to this page. */
  }
}

/** Show `lang` in every group that has it; remember it when the reader chose it. */
function chooseLanguage(lang, { remember = false } = {}) {
  if (remember) saveLanguage(lang);
  groups.forEach((group) => group.selectLanguage(lang));
}

class QdCodeGroup extends HTMLElement {
  /** Joins `blocks` (consecutive figure.code-block elements) into this group, placed where the first one was. */
  build(blocks) {
    const id = `code-group-${++counter}`;
    this.className = 'code-group code-block web-plate';
    const bar = document.createElement('div');
    bar.className = 'tab-bar code-group__bar';
    // The tabs scroll on their own when they don't fit; the copy button sits outside them, on the bar.
    const list = document.createElement('div');
    list.className = 'code-group__tabs';
    list.setAttribute('role', 'tablist');
    list.setAttribute('aria-label', 'Language');
    bar.append(list);
    this.append(bar);

    this.tabs = [];
    this.panels = [];
    blocks.forEach((block, i) => {
      const lang = block.dataset.lang;
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'tab code-group__tab';
      tab.setAttribute('role', 'tab');
      tab.id = `${id}-tab-${i}`;
      tab.dataset.lang = lang;
      tab.setAttribute('aria-controls', `${id}-panel-${i}`);
      tab.textContent = block.querySelector('.code-block__lang')?.dataset.label || lang;
      list.append(tab);

      block.classList.add('code-group__panel');
      block.classList.remove('web-plate');
      block.id = `${id}-panel-${i}`;
      block.setAttribute('role', 'tabpanel');
      block.setAttribute('aria-labelledby', tab.id);
      block.tabIndex = 0;
      this.append(block);

      this.tabs.push(tab);
      this.panels.push(block);
    });

    // One copy button on the bar, outside the tabs, copying the open tab's code: the first block's, moved there
    // (components/copy-button.html; the blocks' own stay hidden in the group).
    const copy = blocks[0].querySelector('qd-copy-button')?.cloneNode(true);
    if (copy) {
      this.setAttribute('data-copy-root', '');
      bar.append(copy);
    }
  }

  connectedCallback() {
    if (this.hasAttribute('data-enhanced') || !this.tabs) return;
    this.tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => chooseLanguage(tab.dataset.lang, { remember: true }));
      tab.addEventListener('keydown', (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        let to = null;
        if (step) to = (i + step + this.tabs.length) % this.tabs.length;
        else if (event.key === 'Home') to = 0;
        else if (event.key === 'End') to = this.tabs.length - 1;
        if (to === null) return;
        event.preventDefault();
        chooseLanguage(this.tabs[to].dataset.lang, { remember: true });
        this.tabs[to].focus();
      });
    });
    this.select(0);
    this.setAttribute('data-enhanced', '');
  }

  selectLanguage(lang) {
    const index = this.tabs.findIndex((tab) => tab.dataset.lang === lang);
    if (index >= 0) this.select(index);
  }

  select(index) {
    this.tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      this.panels[i].hidden = !on;
    });
  }
}

class QdCodeSnippet extends HTMLElement {
  connectedCallback() {
    if (this.hasAttribute('data-enhanced')) return;
    const strip = this.querySelector('.code-snippet__deployments');
    const buttons = strip ? [...strip.querySelectorAll('[data-deployment]')] : [];
    const variants = [...this.querySelectorAll(':scope > .code-snippet__variant')];
    const show = (key) => {
      buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.deployment === key)));
      variants.forEach((variant) => {
        variant.hidden = variants.length > 1 && variant.dataset.deployment !== key;
      });
    };
    buttons.forEach((button) => button.addEventListener('click', () => show(button.dataset.deployment)));
    const start = buttons.find((button) => button.getAttribute('aria-pressed') === 'true') ?? buttons[0];
    if (start) show(start.dataset.deployment);
    if (strip) strip.hidden = false;
    this.setAttribute('data-enhanced', '');
  }
}

if (!customElements.get('qd-code-snippet')) customElements.define('qd-code-snippet', QdCodeSnippet);
if (!customElements.get('qd-code-group')) customElements.define('qd-code-group', QdCodeGroup);

/** Consecutive language blocks, in document order: runs of figure.code-block[data-lang] siblings. */
function runs() {
  const out = [];
  const seen = new Set();
  document.querySelectorAll('figure.code-block[data-lang]').forEach((block) => {
    if (seen.has(block) || block.closest('qd-code-group')) return;
    const run = [block];
    seen.add(block);
    let next = block.nextElementSibling;
    while (next?.matches('figure.code-block[data-lang]')) {
      run.push(next);
      seen.add(next);
      next = next.nextElementSibling;
    }
    out.push(run);
  });
  return out;
}

runs().forEach((run) => {
  if (run.length < 2 && !run[0].closest('.code-snippet__variant')) return;
  const group = document.createElement('qd-code-group');
  run[0].before(group);
  group.build(run);
  // Defined before building, so connectedCallback ran with no tabs yet; wire it now.
  group.connectedCallback();
  groups.push(group);
});

const saved = savedLanguage();
if (saved) chooseLanguage(saved);
