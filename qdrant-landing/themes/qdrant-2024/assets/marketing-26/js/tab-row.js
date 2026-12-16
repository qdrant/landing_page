/**
 * Every row of tabs on its own (.tab-list, components/tabs.css) stays on one line; where its tabs don't fit (on
 * phones) it scrolls sideways and swipes, snapping to a tab (CSS). This keeps the selected tab in view, as the kit's
 * useTabRow (web/lib/use-tab-row.ts): when the selection changes (aria-selected, aria-checked, aria-pressed, a
 * checked radio, or .web-selected), when the row resizes, and when its tabs change (a filter's counts), the row
 * scrolls just enough to show the whole tab clear of the fade, smoothly on a selection unless reduced motion is on.
 * It scrolls only to a tab's snap point or the row's ends, and the row only, never the page. It also marks the side
 * with more tabs (data-more: start, end or both), which web.css fades out.
 *
 * Requested by each partial that renders a .tab-list (require-js "tab-row"); it enhances every row on the page once.
 */
// The fade's 32px (web.css) and 4px more; .tab-list's scroll-padding is the same 36px.
const CLEAR = 36;
const SELECTED =
  '[aria-selected="true"], [aria-checked="true"], [aria-pressed="true"], .web-selected, :has(> input:checked), :has(> input:checked) > *';

function enhance(row) {
  if (row.hasAttribute('data-tab-row')) return;
  row.setAttribute('data-tab-row', '');
  const mark = () => {
    const start = row.scrollLeft > 1;
    const end = row.scrollLeft + row.clientWidth < row.scrollWidth - 1;
    const more = start && end ? 'both' : start ? 'start' : end ? 'end' : null;
    if (more) row.dataset.more = more;
    else delete row.dataset.more;
  };
  const show = (smooth) => {
    const max = row.scrollWidth - row.clientWidth;
    // A tab is the row's child, or inside it (a list item holding the tab button, as in the feature tabs).
    const tab = [...row.children].find((el) => el.matches(SELECTED) || el.querySelector(SELECTED));
    if (max <= 0 || !tab) return mark();
    const box = row.getBoundingClientRect();
    const at = (el) => el.getBoundingClientRect().left - box.left + row.scrollLeft;
    const clamp = (x) => Math.min(max, Math.max(0, x));
    const start = at(tab);
    const end = start + tab.getBoundingClientRect().width;
    const now = row.scrollLeft;
    let to = now;
    if (start - now < CLEAR) to = clamp(start - CLEAR);
    else if (end - now > row.clientWidth - CLEAR) {
      const need = Math.min(max, end + CLEAR - row.clientWidth);
      const points = [...row.children].map((el) => clamp(at(el) - CLEAR)).concat(max);
      to = Math.min(...points.filter((p) => p >= need - 0.5));
    }
    if (Math.abs(to - now) >= 1) {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      row.scrollTo({ left: to, behavior: smooth && !still ? 'smooth' : 'auto' });
    }
    mark();
  };
  show(false);
  new MutationObserver((changes) => show(changes.every((c) => c.type === 'attributes'))).observe(row, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['aria-selected', 'aria-checked', 'aria-pressed', 'class'],
  });
  row.addEventListener('change', () => show(true));
  new ResizeObserver(() => show(false)).observe(row);
  row.addEventListener('scroll', mark, { passive: true });
}

document.querySelectorAll('.tab-list').forEach(enhance);
