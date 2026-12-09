import { bindFilterForm } from './filter-form';

const directory = document.querySelector('.guide-directory');
if (directory) {
  const form = directory.querySelector('form');
  const query = form.elements.namedItem('q');
  const guides = [...directory.querySelectorAll('[data-guide]')];
  const topics = [...directory.querySelectorAll('[data-guide-topic]')];
  const groups = [...directory.querySelectorAll('[data-guide-group]')];
  const jumps = directory.querySelector('[data-guide-jumps]');
  const count = directory.querySelector('[data-guide-count]');
  const empty = directory.querySelector('[data-guide-empty]');

  function filter() {
    const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    guides.forEach(guide => {
      guide.hidden = !terms.every(term => guide.dataset.search.includes(term));
      if (!guide.hidden) visible += 1;
    });
    topics.forEach(topic => {
      topic.hidden = !topic.querySelector('[data-guide]:not([hidden])');
    });
    groups.forEach(group => {
      group.hidden = !group.querySelector('[data-guide-topic]:not([hidden])');
    });
    if (jumps) jumps.hidden = groups.some(group => group.hidden);
    count.textContent = `${visible} ${visible === 1 ? 'guide' : 'guides'}`;
    empty.hidden = visible !== 0;
  }

  count.hidden = false;
  bindFilterForm(form, [query], filter);

  jumps?.querySelectorAll('a').forEach(link => {
    const heading = document.getElementById(link.hash.slice(1))?.querySelector('h2');
    link.addEventListener('click', () => heading?.focus({ preventScroll: true }));
  });
}
