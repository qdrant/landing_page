import { DOCS_HEADER_OFFSET } from './constants';

// Docs navigation measures the heading before a lazy figure can switch from
// its fallback aspect ratio to a taller, stacked layout. Follow that heading
// only until the preceding figures settle or the reader takes over.
const article = document.querySelector('.im-body');
let observer;

function stopTracking() {
  observer?.disconnect();
}

function trackHeading() {
  stopTracking();
  const target = document.getElementById(location.hash.slice(1));
  if (!article?.contains(target)) return;

  const pending = Array.from(article.querySelectorAll('.island:not(.is-ready, .is-failed)'))
    .filter(figure => figure.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (!pending.length) return;

  observer = new ResizeObserver(entries => {
    // Ignore the initial observation. The regular docs handler owns the jump.
    if (!entries.some(({ target }) => target.matches('.is-ready, .is-failed'))) return;
    const delta = target.getBoundingClientRect().top - DOCS_HEADER_OFFSET;
    if (Math.abs(delta) > 1) window.scrollBy({ top: delta, behavior: 'instant' });
    if (pending.every(figure => figure.matches('.is-ready, .is-failed'))) stopTracking();
  });
  pending.forEach(figure => observer.observe(figure));
}

for (const event of ['wheel', 'touchstart', 'keydown', 'pointerdown']) {
  document.addEventListener(event, stopTracking, { passive: true });
}
document.addEventListener('click', event => {
  if (event.target.closest('a[href^="#"]')) trackHeading();
});
window.addEventListener('hashchange', trackHeading);
document.addEventListener('DOMContentLoaded', trackHeading);
