# Theme assets

CSS and JS for qdrant.tech, grouped by who owns them. There are four
directories and nothing else:

| Directory | Owner | What it holds |
|---|---|---|
| `lib/` | nobody in particular | Part-neutral code: analytics and consent, code blocks, heading anchors, third-party wrappers, shared Sass values |
| `shortcodes/` | the shortcode | Styles and scripts for content shortcodes, loaded only where a shortcode is used |
| `marketing-26/` | the 2026 marketing design | Pages whose `type` starts with `marketing-26/`; see `marketing-26/README.md` |
| `docs/` | the documentation part | The `documentation`, `learn`, `course`, and `articles` sections |

## Dependencies point toward `lib/`

| Files in | May import from |
|---|---|
| `lib/` | `lib/`, `node_modules` |
| `shortcodes/` | `shortcodes/`, `lib/`, `node_modules` |
| `marketing-26/` | `marketing-26/`, `lib/`, `node_modules`, and the brand kit under `assets/brand-kit/` |
| `docs/` | `docs/`, `lib/`, `node_modules` |

`marketing-26/` and `docs/` never import from each other. The old marketing
design's `marketing/` directory was removed in December 2026.

Nothing imports from `shortcodes/` except shortcodes. Templates load shortcode
assets; see `shortcodes/README.md`.

## Where the templates load them

| Assets | Template |
|---|---|
| `marketing-26/` | `layouts/partials/marketing-26/{css,fonts,scripts}.html` |
| `docs/` | `layouts/partials/documentation/{css,js,js-head}.html` |
| `lib/analytics/` | `layouts/partials/common/analytics/{head,body}.html` |
| `lib/code-blocks/` | `layouts/partials/common/code-blocks/{css,js}.html` |
| `lib/copy-markdown/` | `layouts/partials/common/copy-markdown/{button,css,js}.html` |
| `lib/heading-anchors/` | `layouts/partials/common/heading-anchors/{css,js}.html` |
| `lib/vendor/` | each part's own `css.html` and `js.html` |
| `shortcodes/` | `layouts/partials/common/shortcode-assets/{css,js}.html` |

`layouts/partials/common/is-docs-part.html` decides which part a page belongs to.

## Adding a file

- Used by one part only: put it in that part's tree.
- Used by both parts and part-neutral (no part's look, layout, or theme
  variables): put it in `lib/`, as a component with its own partials if a part
  might want to swap it.
- Third-party code both parts need: wrap it in `lib/vendor/`.
- Styles or script for one shortcode: `shortcodes/<name>/`. See the
  `shortcodes` agent skill.
