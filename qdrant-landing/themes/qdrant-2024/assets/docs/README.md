# Documentation part assets

CSS and JS for the documentation part of the site: the `documentation`,
`learn`, `course`, and `articles` sections. They load through
`layouts/partials/documentation/css.html`, `js.html`, and `js-head.html`.

This tree must not depend on the marketing part, which is the 2026 marketing
design (`marketing/`) and shares nothing with it but `lib/`. Rules:

- **Import only from `docs/`, `lib/`, or `node_modules`.** Never from
  `marketing/` or `shortcodes/`.
- **Files such as `js/helpers.js` and `css/_bootstrap-tools.scss` were copies
  of the old marketing design's files.** That design was removed in December
  2026, so they are the documentation part's own now, with no copy to keep in
  step.
- **Code that both parts could use and that belongs to neither goes in `lib/`,**
  not here. See `assets/README.md`.

`css/core.scss` and `css/documentation.scss` load on every documentation page.
`css/articles.scss` loads on top of them in the `articles` section.
