# The brand kit: the source of truth for marketing-26

The 2026 design lives in [qdrant/qdrant-brand-kit](https://github.com/qdrant/qdrant-brand-kit)
(Next.js, React, Tailwind, shadcn on Base UI), shown at
`https://qdrant-brand-studio.netlify.app`. **We copy how it looks, not how it is
built.** Never paste its React code or Tailwind classes into Hugo. Read a class
string as a spec: each utility is one declaration you write in plain CSS with
the kit's tokens.

## Read the pinned copy, not the website

The kit is an npm dependency pinned to a commit
(`themes/qdrant-2024/package.hugo.json`), installed at
`qdrant-landing/node_modules/qdrant-brand-kit/`. Read the files there: they are
the version our CSS is built against. The Studio website shows the kit's latest
`main`, which can be ahead of the pin.

| What | File in the kit | Use it for |
|---|---|---|
| The website's rules | `web/guidelines.ts` | Every rule for building qdrant.tech, each with who decided it and when. Read it before your first marketing-26 change; it changes often, so never rely on values remembered from an earlier session |
| How sections are built | `web/AGENTS.md` | Structure: sections, plates, lines, links, visuals, images |
| A section's markup | `web/sections/<name>.tsx` | Layouts, parts, and the exact Tailwind classes to translate |
| A section's contract | `web/registry/<name>.ts` | Variants, when to use it, rules, anatomy, props |
| Copy | `web/content/*.ts` | Real qdrant.tech copy, word for word (`site.ts` has the menus and footer) |
| Helpers | `web/lib/*.tsx` | `section.tsx` (padding, container, lines), `plate.tsx`, `node.tsx`, `tone.tsx`, `type.tsx` (the responsive heading scale) |
| Design system | `design-system/components/ui/<name>.tsx`, `design-system/DESIGN.md` | Component structure, states, and decisions |
| Tokens | `primitives/*/` | Already imported by our CSS; read them to find a token's name |

To see a section rendered, open `https://qdrant-brand-studio.netlify.app/web/docs/<name>`
(remembering it may be ahead of the pin), or take Playwright screenshots of it
at 1440px and 390px wide in both themes.

## What we import as is, and what we recreate

Imported unmodified into our stylesheet (`assets/marketing-26/css/main.css`):
the primitives' CSS, the design system's component values
(`design-system/styles/components/*.css`, plain CSS variables), and the
website's `web/styles/web.css` (surfaces, rails, seams, nodes, plates, trays,
tones, links, code colors). So their class names are ours too: use `web-plate`,
`web-tray`, `web-seam`, `web-rule`, `web-bleed`, `web-grid`, `web-cells`,
`web-icon-tile`, `web-tone-*`, `web-link`, `web-link-quiet`, `web-selected`
exactly as the kit's sections do.

Recreated by us: every section and component template, and the CSS that the
kit writes as Tailwind classes.

## Section names

Our section partials use the kit's names, so a kit file and a Hugo partial
always match: `sections/<name>.tsx` in the kit is
`layouts/partials/marketing-26/sections/<name>.html` here. Parameter names follow
the kit's props for that section. The kit's `theme` prop is not a parameter on
our side: the whole page follows the reader's theme. `surface` (`default` or
`raised`) is.

## The rules that change least

A reminder, not a substitute for `web/guidelines.ts`:

- A section never sets its own colors, fonts, or radii, and never a hex value.
- A page is built from the library. If it needs something a section cannot
  do, add a parameter or slot to the section. Never a page-only section.
- A page is all dark or all light; sections differ only by surface.
- Amaranth is the accent (the primary button, small brand marks), indigo the
  second color (nodes, active states, links, focus). Never a flat fill behind
  text.
- Icons are Lucide only, on a tinted tile, never amaranth.
- Calls to action are buttons, never links.
- Graphics are SVG, HTML, or canvas. Raster images only for the exceptions in
  `marketing-26-assets` (people's photos, blog thumbnails).
- Never invent copy, numbers, dates, names, or links.
- Patterns and effects only when the design lead approved them. Anything the
  kit marks "exploring" or "proposal" is not part of the design yet.

## Checking your work

Every marketing-26 skill ends with these checks. Report what you ran and what
you saw.

1. Build in `qdrant-landing/` with `hugo` and read the output unpiped: grep it
   for `ERROR`, because `--quiet` hides failures behind exit code 0. Hugo
   0.160.1 and Dart Sass on `PATH` (`AGENTS.md`).
2. Look at what changed in both themes at 1440px and 390px, next to the
   Studio's version of the same page or section. For a section, use the catalog
   (`HUGO_PARAMS_CATALOG=true hugo serve`, `/marketing-26/catalog/`).
3. Open the page's Markdown output (`<url>/index.md`): headings, copy, and
   links, no HTML.
4. Use the keyboard on anything interactive, and check that nothing scrolls
   sideways at 320px.

