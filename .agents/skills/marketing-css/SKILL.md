---
name: marketing-css
description: Rules for writing CSS for the 2026 qdrant.tech marketing design (marketing) - plain CSS built with Hugo css.Build, cascade layers, the brand kit's tokens and web.css imported unmodified, kit-bridge.css, theming through data-theme, sections with rails and seams, container queries, and the Baseline browser policy. Use when writing or reviewing CSS under themes/qdrant-2024/assets/marketing/, bumping or reading the brand kit's tokens, styling a marketing section or component, deciding whether a modern CSS feature may be used, or when the user mentions @layer, tokens, color-scheme, theming, Tailwind, or container queries in the new design.
metadata:
  version: "0.3-draft"
  related:
    - marketing-kit-update
    - marketing-component
    - marketing-page
---

# CSS for marketing

Applies to `qdrant-landing/themes/qdrant-2024/assets/marketing/css/`.
Written from scratch: never import, copy, or imitate the old
`assets/marketing/` or `assets/docs/` styles, and never Bootstrap or Sass.
Values come from the brand kit
(`../marketing-component/references/studio-kit.md`).

## Build

`partials/marketing/css.html` bundles `main.css` with Hugo's `css.Build`
(esbuild): `@import`s are inlined, nesting and `@layer` pass through, the output
is minified and fingerprinted. One stylesheet per page, plus shortcode CSS on
pages that use a shortcode. No Sass, no PostCSS, no Tailwind.

Hugo caches a `css.Build` result by its input file only. `css.html` renames
the input with a hash of every CSS file it can import, so a change in any of
them rebuilds the bundle. Keep that hash if you change `css.html`; without it,
an edit to an imported file can silently ship the old CSS.

A kit rule in the `kit` layer loses to any of our layers, even with a more
specific selector. When our section padding or layout overrides a kit rule the
design depends on (like `web.css` setting a closing row of cells on the
section's line), repeat the kit rule in our layer with a comment.

**Why no Tailwind:** the kit's tokens are CSS custom properties we import
directly, so Tailwind would add a build dependency and long class lists in
templates without adding anything. Templates use named component classes, so
pages are composed from existing components instead of styled ad hoc. No
`@apply` either. The one exception is inside a React island built from the
kit's shadcn components (`marketing-component`): Tailwind compiled for the
island's sources only, without its reset, into a stylesheet that loads with the
island.

### Reading the kit's Tailwind classes

The kit's class strings are the spec. One trap costs a pixel per line: in
Tailwind, a font-size utility sets the line height too. When the kit writes
`text-sm` and nothing overrides the leading, the element is 14px on a 20px line,
not our 14px × 1.5. Write both:

| Kit class | font-size | line-height |
|---|---|---|
| `text-xs` | `var(--qd-font-size-12)` | `1rem` |
| `text-sm` | `var(--qd-font-size-14)` | `1.25rem` |
| `text-base` | `var(--qd-font-size-16)` | `1.5rem` |
| `text-lg` | `var(--qd-font-size-18)` | `1.75rem` |
| `text-xl` | `var(--qd-font-size-20)` | `1.75rem` |
| `text-2xl` | `var(--qd-font-size-24)` | `2rem` |

Mark it in the CSS (`line-height: 1.25rem; /* the kit's text-sm sets it */`).
The kit's `type.*` helpers (`web/lib/type.tsx`) set their own leading instead,
and our type classes already match them. `text-balance` is not part of
`heading.card`: only page, section, and statement headings balance.

To find these, compare section heights with the Studio at 390, 768, and
1440px, then the position and line height of every text node in a section
that differs. Screenshots hide a 1px drift.

## Layers and files

```css
@layer reset, kit, base, layout, components, shortcodes, sections, utilities;
```

| Layer | Files |
|---|---|
| `reset` | `reset.css` |
| `kit` | The kit's files, unmodified, from `assets/brand-kit/` (mounted in `config.toml`): `primitives/*.css`, `design-system/styles/components/*.css`, `web/styles/web.css`. Plus `kit-bridge.css` |
| `base` | `base.css`: body, headings, focus, cursor |
| `layout` | `layout.css`: `.section`, `.section__inner`, `.section__rails`, the junctions, and the rules for the first section under the navbar |
| `components` | `components/<name>.css`, one per component |
| `shortcodes` | Shortcode CSS that renders inside a marketing page |
| `sections` | `sections/<name>.css`, one per section, with its effects |
| `utilities` | `utilities.css`: `visually-hidden`, `skip-link`. The only layer that may use `!important` |

- Every rule is in a layer. Unlayered CSS beats all layers.
- Add an `@import` to `main.css` for every new file, in its layer.
- `:where()` in `reset` and `base`, so their specificity is zero.
- Never edit a kit file. If the kit is wrong, tell the user so it is fixed
  upstream.

## Tokens

Use the kit's names. Find them in
`qdrant-landing/node_modules/qdrant-brand-kit/primitives/`.

| Kind | Names | Examples |
|---|---|---|
| Palette | `--qd-color-<family>-<step>` | `--qd-color-indigo-400`. In sections, prefer a role |
| Roles by theme | `--qd-color-<role>`, and shadcn's names from `kit-bridge.css` | `--background`, `--foreground`, `--card`, `--popover`, `--muted`, `--muted-foreground`, `--border`, `--ring` |
| Website | `--web-*` from `web.css` | `--web-line`, `--web-indigo`, `--web-link`, `--web-card-gap`, `--web-heading-weight` |
| Type | `--qd-type-*`, `--qd-font-*` | `--qd-type-h3-size`, `--qd-font-family-mono`, `--qd-font-size-14` |
| Space, radius, layout | `--qd-spacing-*` (4px steps), `--qd-radius-*`, `--radius-*`, `--qd-layout-*` | `--qd-spacing-24`, `--radius-xl`, `--qd-layout-content-width` |
| Component values | `--qd-ui-<component>-*` | `--qd-ui-button-height`, `--qd-ui-focus-color` |
| Our component knobs | `--<component>-*` | `--button-font-size`, `--logo-height` |

- No hex, `rgb()`, or `oklch()` literals, and no raw pixel values for color,
  spacing, radii, or font size in components or sections. If no token fits,
  ask instead of inventing one.
- `kit-bridge.css` supplies what the kit's CSS reads from its Tailwind setup
  (`--spacing`, `--text-sm`, `--radius-*`, `--font-*`) and mirrors the role
  blocks of the kit's `design-system/styles/globals.css`, so it changes when
  the kit's does (`marketing-kit-update`).

## Theming

The kit themes with selectors, and so do we: `:root` is dark, `[data-theme="dark"]`
and `[data-theme="light"]` blocks set the roles. `theme-init.html` sets
`data-theme` on `<html>` before the first paint (`marketing-page`). For now
it is always `dark` outside the catalog, on purpose, until marketing gets a
theme switch. Keep the light theme's CSS correct anyway: the catalog shows it,
and the switch will need it.

- Components and sections never mention a theme: no `[data-theme]` and no
  `prefers-color-scheme` in their CSS. A value that differs by theme is a token,
  defined in a theme block in `kit-bridge.css` (`:root, [data-theme="dark"]`
  and `[data-theme="light"]`), the way `--badge-outline-fill` is.
- The one exception: the logo swaps files by theme (`components/logo.css`).
- `color-scheme` follows the theme (`kit-bridge.css`), so form controls and
  scrollbars do too.
- `data-context="marketing"` (on `<html>`) makes the accent amaranth; a
  product screen inside the page switches back with `data-context="product"`.
- `data-surface="raised"` on a section switches its surface roles (`web.css`).

## Layout

- A section is `.section` with `data-spacing` (`default`: 80px, 120px from lg;
  `compact`: 80px; `none`), its rails from `partials/marketing/lib/rails.html`
  as the first child, and `.section__inner` (1200px, or `data-width="narrow"`
  or `"full"`) as the last child. `web.css` relies on that order.
- A section with lines also has class `web-seam`. A horizontal line inside a
  section that should reach the rails gets `web-rule web-bleed`.
- Cards side by side are `var(--web-card-gap)` apart (16px); columns of a
  layout `var(--qd-layout-column-gap)` (24px).
- Grids: `repeat(auto-fit, minmax(min(var(--grid-min), 100%), 1fr))` collapse
  to one column on phones without a media query.
- Components adapt to their slot with container queries. Viewport media
  queries are for page layout, mobile first, range syntax, at the kit's
  breakpoints (640, 768, 1024, 1280, 1536px; custom properties cannot be used
  in media queries).
- Logical properties, `gap` instead of margins between siblings.
- Nothing scrolls sideways at 390px or at 320px.

## Browser policy: Baseline

Use freely (Baseline Widely available): `@layer`, nesting, custom properties,
`color-scheme`, `color-mix()`, `@supports`, container queries, `:has()`,
`:is()`, `:where()`, `:focus-visible`, `:user-invalid`, grid, `subgrid`,
`clamp()`, logical properties, `aspect-ratio`, `dvh`, range media queries,
`oklch()`, `accent-color`, `text-wrap: balance`, scroll-snap, `<dialog>`,
`popover`, `inert`, `mask`.

Only as progressive enhancement, inside `@supports` or where absence is
harmless: `@property`, `@starting-style`, `transition-behavior`, relative color
syntax, `content-visibility`, view transitions, scroll-driven animations,
anchor positioning, `@scope`, container style queries, `text-wrap: pretty`,
`interpolate-size`, `scrollbar-color`, `corner-shape`.

Not available: `@custom-media`, CSS `@function` and `@mixin`.

## Selectors, motion, and accessibility

- State from ARIA and data attributes, never presentational classes.
- Non-essential motion inside `@media (prefers-reduced-motion: no-preference)`.
- A visible focus style on everything interactive, indigo
  (`--qd-ui-focus-color`, `--ring`).
- Text contrast at least 4.5:1 (3:1 for large text) in both themes; use the
  roles that hold the kit's contrast steps (`--web-link`, `--muted-foreground`).

## Check

The shared checks in `../marketing-component/references/studio-kit.md`.
For CSS, step 2 matters most: compare section heights and text positions with
the Studio, as "Reading the kit's Tailwind classes" describes.
