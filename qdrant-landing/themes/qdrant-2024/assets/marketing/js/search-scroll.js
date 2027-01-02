/**
 * A search result's link names the passage it found: ?selector=<a CSS selector, base64>&q=<the search>, built by the
 * site's search dialog (qdrant-page-search, js/search-field.js). This scrolls an article to that passage and marks
 * it for three seconds, as the widget's own scroll.min.js does on the documentation (lib/vendor/page-search-scroll.js).
 * That file isn't used here: it throws when the selector matches nothing, it scrolls to a fixed 250px (here the
 * root's scroll-padding clears the sticky navbar), and its yellow mark is unreadable on the dark theme.
 *
 * The search index stores each passage's full path from <html>, and a path recorded on the old design
 * ("... > article > div:nth-of-type(3) > div:nth-of-type(2) > h3:nth-of-type(1)") matches nothing on this one. The
 * article's text is the same, so the part after the old text column finds the passage in this one (.prose). Drop
 * that fallback once the index has been rebuilt from the new pages.
 */
export function find(selector, root = document) {
  const tries = [selector, selector.replace(/^.*\barticle > div[^>]*> div[^>]*> /, '.prose > ')];
  for (const s of tries) {
    try {
      const el = root.querySelector(s);
      if (el) return el;
    } catch {
      // Not a selector: the link is broken, and the article opens at its top.
    }
  }
  return null;
}

const params = new URLSearchParams(window.location.search);
let selector = '';
try {
  selector = window.atob(params.get('selector') ?? '');
} catch {
  // Not base64.
}
const target = selector && find(selector);
if (target) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // After the page has loaded, so images above the passage have their height and the mark's three seconds start
  // when the passage is on screen.
  const go = () => {
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    target.setAttribute('data-search-hit', '');
    setTimeout(() => target.removeAttribute('data-search-hit'), 3000);
  };
  if (document.readyState === 'complete') go();
  else window.addEventListener('load', go, { once: true });
}
