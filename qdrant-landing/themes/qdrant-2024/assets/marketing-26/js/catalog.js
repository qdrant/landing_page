/**
 * The catalog page's theme buttons (layouts/marketing-26/catalog/single.html). They save the choice the
 * way the documentation's theme switch does ("theme" in localStorage: light, dark, or auto), so the
 * pre-paint script (partials/marketing-26/theme-init.html) keeps it on the next load.
 */
const apply = (choice) => {
  const theme =
    choice === 'auto' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : choice;
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem('theme', choice);
  } catch {
    // Storage blocked: the choice lasts until the page reloads.
  }
};

for (const button of document.querySelectorAll('[data-catalog-theme]')) {
  button.addEventListener('click', () => apply(button.dataset.catalogTheme));
}
