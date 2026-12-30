# Heading anchors

The `#` link next to headings on documentation pages. Clicking it copies the
heading's URL and shows a short "Copied" toast. Only the documentation part
loads it; the marketing design, the blog included, has none.

| File | What it does |
|---|---|
| `heading-anchors.js` | Adds the links with the `anchor-js` library to headings in `.documentation-article` and interactive tutorials (`.docs-tutorial .im-body`), and copies the URL on click. Its `.qdrant-post__body` selector is left from the old design's post layout, which no template renders now. |
| `heading-anchors.scss` | The "Copied" toast. |

## How a part uses it

Two partials, called by the documentation part on every page:

- `layouts/partials/common/heading-anchors/css.html`, after `common/code-blocks/css.html`.
- `layouts/partials/common/heading-anchors/js.html`.

A part that wants heading anchors calls them; to replace them, call the
replacement's own partials instead.

## Rules

- Styles import only `../tools`. Never a part's theme.
- `anchor-js` is imported directly from `node_modules`. This is the only file
  that uses it, so it does not need a global in `assets/lib/vendor/`.
