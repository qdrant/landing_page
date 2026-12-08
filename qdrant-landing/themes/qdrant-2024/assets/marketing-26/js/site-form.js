/**
 * The site form's required groups of checkboxes (partials/marketing-26/components/site-form.html, the kit's SiteForm),
 * which the browser can't check: on submit, a required group with none ticked says "Choose at least one." (linked
 * with aria-describedby, the fieldset marked aria-invalid) and takes the focus; ticking one clears it.
 */
for (const form of document.querySelectorAll('form.site-form')) {
  const groups = [...form.querySelectorAll('fieldset[data-group][data-required]')];
  if (!groups.length) continue;
  const show = (group, on) => {
    const error = group.querySelector('.site-form__error');
    if (error) error.hidden = !on;
    if (on) {
      group.setAttribute('aria-invalid', 'true');
      if (error) group.setAttribute('aria-describedby', error.id);
    } else {
      group.removeAttribute('aria-invalid');
      group.removeAttribute('aria-describedby');
    }
  };
  form.addEventListener('submit', (event) => {
    const empty = groups.filter((g) => !g.querySelector('input[type="checkbox"]:checked'));
    groups.forEach((g) => show(g, empty.includes(g)));
    if (empty.length) {
      event.preventDefault();
      empty[0].querySelector('input[type="checkbox"]')?.focus();
    }
  });
  groups.forEach((g) => g.addEventListener('change', () => show(g, false)));
}
