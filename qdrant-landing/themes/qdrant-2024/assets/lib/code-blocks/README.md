# Code blocks

Everything that makes a code block look and behave like one: Chroma syntax
highlighting, the copy button, and the language tabs. Only the documentation
part loads it. The marketing design colors code with the brand kit's own
tokenizer (`marketing/js/code.js`) and draws its code blocks itself, including
the `code-snippet` shortcode on marketing pages
(`layouts/marketing/_shortcodes/code-snippet.html`).

| File | What it does |
|---|---|
| `code-blocks.scss` | Entry point. Pulls in the three partials in their old `core.css` order. |
| `_copy-btn.scss` | The copy button that `copy-code.js` adds to each `.highlight` block. |
| `_lang-switcher.scss` | The language tabs that `lang-switcher.js` builds. |
| `_syntax-highlight.scss` | Chroma token colors, light and dark. |
| `copy-code.js` | Adds copy buttons to `.highlight` blocks. Its `.js-copy-code` handling served the old marketing design's code windows, which no template renders now. |
| `lang-switcher.js` | Groups consecutive code blocks into language tabs and remembers the choice. |

The markup comes from Hugo: fenced code in Markdown and the `highlight`
function both produce Chroma's `.highlight > pre > code`.

## How a part uses it

Two partials, called by the documentation part on every page:

- `layouts/partials/common/code-blocks/css.html`, right after `docs/css/core.scss`
  (`partials/documentation/css.html`).
- `layouts/partials/common/code-blocks/js.html`, after `lib/vendor/bootstrap-popover.js`,
  which `copy-code.js` needs (`partials/documentation/js.html`).

The marketing design calls neither. A part that wants other code blocks stops
calling these partials and calls its own.

## Rules

- Styles import only `../tools` and each other. Never a part's
  theme. Add missing values to `assets/lib/_tools.scss`.
- Selectors stay generic (`.highlight`, `.chroma`, `.copy-code`, `.lang-tabs`)
  because the markup is Hugo's. Section-specific looks belong in that
  section's stylesheet.
