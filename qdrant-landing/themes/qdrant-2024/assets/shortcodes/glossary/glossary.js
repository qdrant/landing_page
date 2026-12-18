for (const glossary of document.querySelectorAll('[data-shortcode="glossary"]')) {
  const controls = glossary.querySelector('.search-glossary__controls');
  const input = controls.querySelector('input');
  const jump = controls.querySelector('select');
  const status = glossary.querySelector('.search-glossary__status');
  const tokenize = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const topics = [...glossary.querySelectorAll('.search-glossary__topic')].map((element) => ({
    element,
    count: element.querySelector('.search-glossary__count'),
    terms: [...element.querySelectorAll('.search-glossary__term')].map((term) => ({
      element: term,
      names: tokenize([term.id, term.dataset.aliases, term.querySelector('dt').textContent].join(' ')),
      context: tokenize(element.querySelector('.search-glossary__topic-name').textContent + ' ' +
        term.querySelector('p').textContent),
    })),
  }));
  const allTerms = topics.flatMap(({ terms }) => terms);

  let openBeforeSearch;
  function filter() {
    const words = tokenize(input.value);
    const searching = words.length > 0;
    if (searching && !openBeforeSearch) {
      openBeforeSearch = topics.map(({ element }) => element.open);
    }

    const matchesWords = (tokens) => words.every((word) => tokens.some((token) => token.startsWith(word)));
    const matchesName = (term) => matchesWords(term.names);
    const nameMatches = allTerms.some(matchesName);
    let total = 0;
    topics.forEach(({ element, count, terms }, index) => {
      let matches = 0;
      for (const term of terms) {
        const visible = nameMatches ? matchesName(term) : matchesWords([...term.names, ...term.context]);
        term.element.hidden = !visible;
        matches += Number(visible);
      }
      element.hidden = matches === 0;
      count.textContent = matches === 1 ? '1 term' : `${matches} terms`;
      if (searching) {
        element.open = matches > 0;
      } else if (openBeforeSearch) {
        element.open = openBeforeSearch[index];
      }
      total += matches;
    });

    if (!searching) openBeforeSearch = undefined;
    status.textContent = !searching ? '' : total === 0 ? 'No matching terms. Try a shorter search.' :
      `${total} matching ${total === 1 ? 'term' : 'terms'}`;
  }

  function reveal(hash) {
    const target = document.getElementById(hash.slice(1));
    const topic = target?.closest('.search-glossary__topic');
    if (!topic || !glossary.contains(topic)) return;
    if (topic.hidden || target.hidden || (target === topic && input.value)) {
      input.value = '';
      filter();
    }
    topic.open = true;
    if (target !== topic) target.tabIndex = -1;
    return target;
  }

  function navigate(hash) {
    const target = reveal(hash);
    if (!target) return;
    if (window.location.hash !== hash) history.pushState(null, '', hash);
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
    (target.querySelector(':scope > summary') ?? target).focus({ preventScroll: true });
  }

  glossary.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    // The docs handler scrolls before a closed glossary topic can reveal its target.
    event.stopPropagation();
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    navigate(link.hash);
  }, { capture: true });
  window.addEventListener('hashchange', () => reveal(window.location.hash)?.scrollIntoView({
    block: 'start',
    behavior: 'instant',
  }));
  input.addEventListener('input', filter);
  jump.addEventListener('change', () => {
    navigate(jump.value);
    jump.value = '';
  });
  controls.hidden = false;
  filter();
  reveal(window.location.hash)?.scrollIntoView({ block: 'start', behavior: 'instant' });
}
