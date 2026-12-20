// Inlined on Learn pages (guides and tutorials) right after the sidebar, so it
// runs before first paint. The server renders the Learn sidebar; when the
// reader arrived from a Develop, Deploy, or Ecosystem sidebar or page, this
// swaps in that tab's sidebar from a <template> Hugo rendered for this page
// and highlights that tab. Direct, external, and stale arrivals keep Learn.
// The URL never changes.
import { INTENT_KEY, TABS } from './nav-context-keys.js';

(function () {
  const root = document.documentElement;
  const path = window.location.pathname;
  let storage = null;
  try {
    storage = window.sessionStorage;
  } catch (e) {
    return;
  }
  const read = (key) => {
    try {
      return JSON.parse(storage.getItem(key) || 'null');
    } catch (e) {
      return null;
    }
  };

  const intent = read(INTENT_KEY);
  try {
    storage.removeItem(INTENT_KEY);
  } catch (e) {
    // Ignore: the intent is single use either way.
  }

  const entry = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
  const restoring = entry && (entry.type === 'reload' || entry.type === 'back_forward');

  let context = null;
  if (intent && intent.path === path) {
    context = { tab: intent.tab };
  } else if (restoring) {
    // Reload and Back restore the tab of this history entry only. An entry
    // without one (a direct visit, or a link from Learn) shows Learn.
    context = window.history.state && window.history.state.docsContext;
  }

  const template = context && TABS.includes(context.tab)
    ? document.querySelector(`template[data-docs-context="${context.tab}"]`)
    : null;
  if (!template) return;

  document.querySelectorAll('.docs-menu__content').forEach((menu) => {
    menu.replaceChildren(template.content.cloneNode(true));
  });

  document.querySelectorAll('[data-docs-tab]').forEach((link) => {
    link.classList.toggle('active', link.dataset.docsTab === context.tab);
  });

  root.dataset.docsContext = context.tab;
  const remember = () => {
    try {
      window.history.replaceState(Object.assign({}, window.history.state, { docsContext: context }), '');
    } catch (e) {
      // Ignore: the swap above already happened.
    }
  };
  remember();
  // A native fragment link (such as a heading anchor) adds a history entry
  // with an empty state; give it this page's tab so reload restores it.
  window.addEventListener('hashchange', () => {
    if (!(window.history.state && window.history.state.docsContext)) remember();
  });
})();
