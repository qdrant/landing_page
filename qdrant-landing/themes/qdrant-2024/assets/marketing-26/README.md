# marketing-26

Assets for the 2026 marketing design. A page uses them when its `type` starts with
`marketing-26/` (the page shell is `layouts/marketing-26/baseof.html`). Nothing
here imports from the old `marketing/` or from `docs/`, and nothing there
imports from here.

The design comes from the brand kit,
[qdrant/qdrant-brand-kit](https://github.com/qdrant/qdrant-brand-kit), shown at
[qdrant-brand-studio.netlify.app](https://qdrant-brand-studio.netlify.app).
Agents: read the `marketing-26-*` skills first.

## The brand kit is a dependency

The kit is an npm git dependency pinned to a commit in
`themes/qdrant-2024/package.hugo.json` (and `package-lock.json`).
`qdrant-landing/config.toml` mounts the parts we use under `assets/brand-kit/`,
and Lucide icons under `assets/lucide/`:

| Mounted at | From the kit | Used for |
|---|---|---|
| `assets/brand-kit/primitives/` | `primitives/*.css` | Tokens: palette and roles by theme, type, spacing, radius, borders, breakpoints |
| `assets/brand-kit/design-system/styles/components/` | Component values | `--qd-ui-*` variables for buttons, badges, fields, menus |
| `assets/brand-kit/web/styles/` | `web.css` | The website's surfaces, lines, plates, tones, links, code colors |
| `assets/brand-kit/brand-assets/logo/` | Logo SVGs | The logo component |
| `assets/brand-kit/web/assets/` | Social marks, badges, logos (SVG) | The footer, later sections |

Kit files are used unmodified. Updating the kit means changing the commit in
`package.hugo.json`, running `hugo mod npm pack` and `npm install` in
`qdrant-landing/`, and checking the catalog. Two things follow the kit by hand:

- `css/kit-bridge.css` mirrors the plain-CSS role blocks of the kit's
  `design-system/styles/globals.css`, a Tailwind file that cannot be bundled.
- `fonts/` holds woff2 subsets of the kit's fonts. Run
  `automation/marketing-26/build-fonts.sh` if the kit's fonts change.

## What is here

| Path | What it holds |
|---|---|
| `css/main.css` | The entry file: the layer order and the imports. Built with `css.Build` into one stylesheet |
| `css/kit-bridge.css` | Values the kit's CSS reads from Tailwind and from `globals.css` |
| `css/reset.css`, `base.css`, `layout.css`, `utilities.css` | Reset, element defaults, sections and the page's lines, a few utilities |
| `css/components/` | One file per component (`button`, `badge`, `icon`, `logo`, ...) |
| `css/sections/` | One file per section (`navbar`, `footer`), plus the catalog page's |
| `js/` | One ES module per behavior, loaded only where a component asks for it (`partials/marketing-26/require-js.html`) |
| `fonts/` | Mona Sans and Mona Sans Mono, woff2 subsets of the kit's fonts, with their license |

## The catalog

`/marketing-26/catalog/` shows every component and section in every variant, in
both themes. It is built only when asked for, and never in production:

```bash
cd qdrant-landing && HUGO_PARAMS_CATALOG=true hugo serve
```

then open http://localhost:1313/marketing-26/catalog/. Components are in
`layouts/marketing-26/catalog/single.html`, section variants in
`data/marketing-26/catalog.yaml` (`content/marketing-26/_content.gotmpl` adds
the page).

The pages on the new design are at their real URLs. Each is a folder,
`content/<name>/`: an `_index.md` with the page's front matter, and one
front-matter-only file per section, ordered by `weight`. The home page and the
blog keep their section files in `content/page-sections/<page>/`
(`sectionsFrom`), since their own folders hold other pages.
