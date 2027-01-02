# Third-party wrappers

Entry points for third-party libraries that our own code uses. Each one is
built once and served from a single URL, so a visitor who moves between the
parts downloads it once.

| File | Library | Read by |
|---|---|---|
| `page-search.js` | `qdrant-page-search`, defines `window.initQdrantSearch` | `docs/js/search/search.js`; `marketing/js/search-field.js` bundles it (marketing styles the widget's markup itself and does not load `page-search.scss`) |
| `page-search-scroll.js` | `qdrant-page-search` scroll behavior | loaded directly |
| `page-search.scss` | `qdrant-page-search` styles | the documentation part; `docs/css/search/` overrides it |
| `bootstrap-popover.js` | Bootstrap Popover with Popper, exposed as `window.bootstrap.Popover` | `lib/code-blocks/copy-code.js`, `lib/copy-markdown/copy-markdown.js`, on documentation pages |

## Rules

- **Only third-party code goes here.** Our own wrappers and configuration live
  in the part or the `lib/` component that uses them.
- **A vendor file loads before the script that reads its global.** The wiring
  is in `layouts/partials/documentation/{css,js}.html`. The marketing design
  bundles what it needs into its own modules instead.
- **A library used by one file only does not need a wrapper.** Import it
  directly, as `lib/heading-anchors/heading-anchors.js` does with `anchor-js`.
- **Bootstrap SCSS is not here.** It compiles together with the documentation
  part's `_theme-variables.scss`, so it stays in `docs/css/core.scss`. The
  marketing design doesn't use Bootstrap.
