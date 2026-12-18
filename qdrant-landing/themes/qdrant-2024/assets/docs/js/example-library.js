import { bindFilterForm } from './filter-form';
import { keepContextState } from './nav-context-keys.js';

// The gallery used to filter by goal (`?goal=Get+Started`). Use-case categories replaced goals,
// and an old link searches for its goal's words, which match the category names.
function migrateGoalParam() {
  const url = new URL(window.location.href);
  const goal = url.searchParams.get('goal');
  if (goal === null) return;
  url.searchParams.delete('goal');
  const terms = [url.searchParams.get('q'), goal].map(value => (value || '').trim()).filter(Boolean);
  if (terms.length) url.searchParams.set('q', terms.join(' '));
  window.history.replaceState(keepContextState(), '', url);
}

const library = document.querySelector('.example-library');
if (library) {
  migrateGoalParam();
  const form = library.querySelector('form');
  const query = form.elements.namedItem('q');
  const category = form.elements.namedItem('category');
  const stack = form.elements.namedItem('stack');
  const mainStacks = new Set([...stack.options].map(option => option.value).filter(value => value && value !== 'other'));
  const cards = [...library.querySelectorAll('[data-example]')];
  const count = library.querySelector('[data-example-count]');
  const empty = library.querySelector('[data-example-empty]');

  function filter() {
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    cards.forEach(card => {
      const cardStacks = card.dataset.stack.split('|');
      const matchesStack = !stack.value || (stack.value === 'other'
        ? cardStacks.some(name => !mainStacks.has(name))
        : cardStacks.includes(stack.value));
      const match = (!category.value || card.dataset.category === category.value)
        && matchesStack
        && terms.every(term => card.dataset.search.includes(term));
      card.hidden = !match;
      if (match) visible += 1;
    });
    count.textContent = `${visible} ${visible === 1 ? 'result' : 'results'}`;
    empty.hidden = visible !== 0;
  }

  bindFilterForm(form, [query, category, stack], filter);
}
