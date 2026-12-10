// Inlined on Learn pages (guides and tutorials) right after the sidebar, so it
// runs before first paint. The server renders the Learn sidebar; when the
// reader arrived from a Develop, Deploy, or Ecosystem sidebar or page, this
// swaps in that tab's sidebar from a <template> Hugo rendered for this page,
// keeps the group they used open, and highlights that tab. Direct, external,
// and stale arrivals keep Learn. The URL never changes.
import { INTENT_KEY, contextKey, TABS } from './nav-context-keys.js';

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
    context = { tab: intent.tab, group: intent.group || null };
  } else if (restoring) {
    context = (window.history.state && window.history.state.docsContext) || read(contextKey(path));
  }

  const template = context && TABS.includes(context.tab)
    ? document.querySelector(`template[data-docs-context="${context.tab}"]`)
    : null;
  if (!template) {
    try {
      storage.removeItem(contextKey(path));
    } catch (e) {
      // Ignore.
    }
    return;
  }

  document.querySelectorAll('.docs-menu__content').forEach((menu) => {
    menu.replaceChildren(template.content.cloneNode(true));

    // Hugo marks this page in every group that lists it. Keep the group the
    // reader used (or the first one) and clear the others.
    const groups = [...menu.querySelectorAll('[data-docs-group]')].filter((group) =>
      group.querySelector('.active'),
    );
    const keep = groups.find((group) => group.dataset.docsGroup === context.group) || groups[0];
    groups.forEach((group) => {
      if (group === keep) return;
      group.open = false;
      group.classList.remove('active');
      group.querySelectorAll('.active').forEach((item) => item.classList.remove('active'));
    });
    const current = [...menu.querySelectorAll(`a[href$="${path}"]`)].find(
      (link) => new URL(link.href, window.location.href).pathname === path && link.closest('.active'),
    );
    if (current) current.setAttribute('aria-current', 'page');
  });

  document.querySelectorAll('[data-docs-tab]').forEach((link) => {
    link.classList.toggle('active', link.dataset.docsTab === context.tab);
  });

  root.dataset.docsContext = context.tab;
  try {
    window.history.replaceState(Object.assign({}, window.history.state, { docsContext: context }), '');
    storage.setItem(contextKey(path), JSON.stringify(context));
  } catch (e) {
    // Ignore: the swap above already happened.
  }
})();
