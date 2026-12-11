// Remembers which tab a reader was in when they follow a link, so a Learn page
// (a guide or tutorial) can keep that tab's sidebar. Only same-tab, plain
// clicks count; a click another handler cancels (such as expanding a sidebar
// group) leaves nothing behind. See learn-context.js for the reading side.
import { INTENT_KEY, TABS } from './nav-context-keys.js';

function currentTab() {
  const context = document.documentElement.dataset.docsContext;
  if (TABS.includes(context)) return context;
  const meta = document.querySelector('meta[name="partition"]');
  const partition = meta ? meta.content : '';
  return TABS.includes(partition) ? partition : null;
}

function clearIntent() {
  try {
    sessionStorage.removeItem(INTENT_KEY);
  } catch (e) {
    // Storage unavailable: navigation works without context.
  }
}

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!link) return;
  if (link.target && link.target !== '_self') return;
  if (link.hasAttribute('download')) return;

  const url = new URL(link.href, window.location.href);
  if (url.origin !== window.location.origin) return;
  if (url.pathname === window.location.pathname) return;

  const tab = currentTab();
  const inMenuOrContent = link.closest('.docs-menu, .documentation__content, .im');
  if (!tab || !inMenuOrContent) {
    clearIntent();
    return;
  }
  const group = link.closest('[data-docs-group]');
  try {
    sessionStorage.setItem(
      INTENT_KEY,
      JSON.stringify({ path: url.pathname, tab, group: group ? group.dataset.docsGroup : null }),
    );
  } catch (e) {
    // Storage unavailable: the next page shows its home sidebar.
  }
});
