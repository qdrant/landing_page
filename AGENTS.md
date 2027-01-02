# AGENTS.md

Guidance for AI coding agents working in this repository. This is the Hugo site
behind [qdrant.tech](https://qdrant.tech): the marketing pages, the blog, and
the documentation.

This file is about editing the repository. It is not the agent-facing entry
point for the published site, which is
[`qdrant.tech/llms.txt`](https://qdrant.tech/llms.txt). Its hand-written opening
lives in `qdrant-landing/content/headless/llms.md`; the generated rest comes
from `themes/qdrant-2024/layouts/index.llms.txt`.

## Build and serve

```bash
./run.sh                 # npm install, then hugo serve on :1313
./install-and-build.sh   # what Netlify runs: fetches Dart Sass, builds to public/
```

Three things about the build cause more lost time than everything else combined:

- **Hugo 0.160.1 exactly.** `install-and-build.sh` refuses any other version and
  `run.sh` warns. A different version produces failures that look like content
  bugs.
- **Dart Sass is required, and the npm package named `sass` is not it.** It is a
  different implementation. Without Dart Sass on `PATH`, Hugo still reports a
  successful build and serves stale CSS out of `qdrant-landing/resources/_gen`.
  A panel that renders unstyled after an SCSS change almost always means this
  rather than a mistake in the SCSS.
- **`hugo --quiet` hides build errors.** It has reported exit 0 through a pipe
  while the site failed to render. Grep unpiped output for `ERROR` before
  trusting a green build.

## Layout of the repository

| Path | What it holds |
|---|---|
| `qdrant-landing/content/` | All content. `documentation/` is the docs tree |
| `qdrant-landing/content/headless/`, `.../documentation/headless/` | Page bundles that are never published as URLs: code snippets, prompts |
| `qdrant-landing/themes/qdrant-2024/` | The theme: layouts, shortcodes, SCSS, JS |
| `qdrant-landing/layouts/` | Project layouts, which override the theme's |
| `netlify/edge-functions/` | Netlify Edge Functions (Deno). `agent-skills.ts` serves `/.well-known/agent-skills/` from skills.qdrant.tech. `agents.ts` runs only for requests Netlify classifies as AI agents or crawlers: it counts them, and serves a page's `index.md` to the ones whose Accept header prefers `text/markdown`. `markdown.ts` does the same for any other client that sends `Accept: text/markdown` |
| `automation/` | Checks and generators, each with its own README |
| `.github/workflows/` | CI |

`qdrant-landing/public/`, `qdrant-landing/resources/_gen/`, and `node_modules/`
are generated and git-ignored. Never edit them, and never cite a path under
`public/` as the source of anything.

Project layouts win over theme layouts, which is why `layouts/shortcodes/`
holds the per-output-format variants while the theme holds the HTML ones.

## Assets are split by owner

`themes/qdrant-2024/assets/` holds four directories and nothing else:

| Directory | What it holds | May import from |
|---|---|---|
| `lib/` | Part-neutral code: `analytics/`, `code-blocks/`, `copy-markdown/`, `heading-anchors/`, `vendor/` (third-party wrappers), and `_tools.scss` (shared Sass values) | `lib/`, `node_modules` |
| `shortcodes/` | One folder per shortcode with its own styles or script | `shortcodes/`, `lib/`, `node_modules` |
| `docs/` | The documentation part: `css/` and `js/` | `docs/`, `lib/`, `node_modules` |
| `marketing/` | The 2026 marketing design: `css/`, `js/`, `fonts/`. See `marketing/README.md` | `marketing/`, `lib/`, `node_modules`, `brand-kit/` (mounted) |

Dependencies point toward `lib/`. `marketing/` and `docs/` never import from
each other or from `shortcodes/`. The design before this one was removed in
December 2026, and its successor (named `marketing-26` until then) took over the
`marketing` name. See `assets/README.md`.

The documentation part is the `documentation`, `learn`, `course`, and `articles`
sections (everything reached from the docs header); the marketing part is
everything else, including the blog. `layouts/partials/common/is-docs-part.html`
decides, and `css.html`, `js.html`, and `js-head.html` load
`partials/documentation/` for the documentation part and nothing for the rest,
since marketing pages load their own assets from their own shell.

`themes/qdrant-2024/layouts/partials/` is split the same way, into three
directories and nothing else:

| Directory | What it holds |
|---|---|
| `common/` | Partials both parts use: the page head and the `css.html`, `js.html`, and `js-head.html` dispatchers, the `lib/` component partials, and shared pieces such as `logo`, `svg`, `pagination`, and `table-of-contents` |
| `documentation/` | Partials only documentation pages use |
| `marketing/` | The 2026 marketing design: the head, `sections/`, `components/`, `lib/` |

Call a partial by its full path, for example `partial "common/logo.html"`. A
partial that starts serving both parts moves to `common/`. The project-level
`qdrant-landing/layouts/partials/` (Markdown output, snippets, charts) is a
separate override layer and keeps its own layout.

Marketing pages get their templates through `type: marketing/<section>`, set
in the section's `_index.md` and repeated under `cascade` for the pages inside.
A new marketing section needs both lines, or its pages fall back to
`layouts/_default/`, which has no header, footer, or styles. A page that sets
its own `type` (event pages do, for their event kind) keeps it.

Each `lib/` component has a pair of partials that a part calls where it wants
it, so a part can swap one for something else: `partials/common/analytics/`,
`partials/common/code-blocks/`, `partials/common/copy-markdown/`,
`partials/common/heading-anchors/`. Every theme
must call `partials/common/analytics/head.html` and `body.html`, or its pages
ship without tracking or consent.

Shortcode assets load only on pages that use the shortcode. The shortcode marks
its root element with `data-shortcode="<name>"`, and
`partials/common/shortcode-assets/` finds the markers in `.Content`. See
`assets/shortcodes/README.md`.

## The marketing design

New marketing pages use the brand kit's design, written from scratch in plain
Hugo, CSS, and small ES modules. A section opts in with
`type: marketing/<section>` in its `_index.md` (and under `cascade`), which
gives its pages `layouts/marketing/baseof.html`. The kit,
[qdrant/qdrant-brand-kit](https://github.com/qdrant/qdrant-brand-kit), is an npm
git dependency pinned in `themes/qdrant-2024/package.hugo.json`; `config.toml`
mounts its CSS and SVGs under `assets/brand-kit/` and Lucide icons under
`assets/lucide/`. Defining those mounts replaced Hugo's default mounts, so the
project's own folders are listed there too. The catalog at
`/marketing/catalog/` is built only on request, with
`HUGO_PARAMS_CATALOG=true hugo serve`, and never in production. Pages on the
new design are at their real URLs, each a folder in `content/` with one file
per section. To list them, run this in `qdrant-landing/`; pages inside a
listed section, such as blog posts, get the type through its `cascade`:

```bash
grep -l "type: marketing/" content/*/_index.md content/*/*/index.md
```

Pages whose folder holds other pages (home, blog, pricing, security, events)
keep their section files in `content/page-sections/`. Read the `marketing-*`
skills before changing anything in it.

**Marketing pages are always dark.** `partials/marketing/theme-init.html` sets
`data-theme="dark"` on every marketing page, ignoring the OS setting and any
choice saved by the documentation's theme switch, until marketing gets a theme
switch of its own. This is a deliberate decision (December 2026), not drift
from the kit: a brand kit update must not bring back the system-following
theme, and nobody should change it until the team asks. Keep the light theme's
CSS working, since the switch will need it. The catalog is the one exception:
its theme buttons still switch between both themes.

## Every page has two outputs

A content page renders as HTML and as Markdown at `<url>/index.md`. The Markdown
output is what AI agents consume, and `qdrant.tech/llms.txt` indexes it. It is
not a format conversion of the HTML: `layouts/_default/single.markdown.md`
prepends pointers to the skills catalog and rewrites internal links to their
`index.md` form.

So a change to a page changes two published artifacts. When a shortcode should
behave differently for agents, give it a `<name>.markdown.md` variant in
`layouts/shortcodes/` rather than trying to detect the format inside the HTML
one. `code-snippet`, `include`, `prompt`, and `prompt-index` all do this.

For prose meant only for agents, wrap it in `{{< agents-only >}}...{{< /agents-only >}}`:
it appears in `index.md` and renders nothing in HTML. See the root `README.md`.

## Content conventions

- **`weight` in front matter orders the docs sidebar.** Adding a page without
  one puts it in an unpredictable position.
- **Guides and tutorials are hosted in Learn and listed elsewhere with
  reference files.** To change where a learning page appears, add or edit a
  `type: reference` entry instead of moving the file. See the root
  `README.md`, "Learning Content: Hosted in Learn, Listed Everywhere".
- **Moving or renaming a page needs `aliases`** in the destination's front
  matter. Old URLs are linked from blog posts, from articles, and from the
  pointers prepended to every documentation `index.md`.
- **Prompts belong in `documentation/headless/prompts/`**, one file per prompt,
  included with `{{< prompt "id" >}}`. A prompt body written inline on a page
  reaches the agent-facing `index.md`, where an instruction addressed to an
  agent can displace the question that agent was actually asked. See
  `automation/prompts/README.md`.
- **Agent skill links are `https://skills.qdrant.tech/<path>/SKILL.md`.** The
  bare path without the suffix returns 404, meta skills live under `meta/`, and
  a path that exists in the `qdrant/skills` repository is not necessarily
  published. `https://skills.qdrant.tech/llms.txt` lists what is actually
  served.

## Full-width pages

A documentation page can drop the sidebar and the article column with
`layout: immersive` in its front matter. The layout
(`themes/qdrant-2024/layouts/documentation/immersive.html`) keeps the
documentation header and footer; its styles are in
`assets/docs/css/immersive.scss`. Compose the page from the flat `im` shortcode
(`{{< im kind="section" ... >}}` and `{{< im kind="end-section" >}}`, and the
same for `hero`, `card`, `cells`, `cell`, `strip`, `frame`), with Markdown,
`code-snippet`, and `island` between the calls. Don't nest them in a `{{% %}}`
pair: Hugo then runs their HTML through Markdown, and indented HTML turns into
code blocks. Every `im` call needs blank lines around it, or Hugo wraps it into
a paragraph. The Markdown output turns the blocks into plain headings and text,
so the content has to read well without the composition. The geo search tutorial
(`documentation/tutorials-search-engineering/geo-search.md`) is the reference.

## Code snippets

- **Code samples belong in `documentation/headless/snippets/`**, not written
  inline. They are compilable sources that CI type-checks against the real
  client libraries. See `automation/snippets/README.md` for authoring
  conventions, deployment variants, and snippets for unreleased Qdrant
  versions, and the root `README.md` for the `code-snippet` shortcode.
- **`generated/` is derived, not written.** `automation/snippets/generate-md.py`
  creates the Markdown in each `generated/` directory. Commit its output and
  never edit it by hand.
- **Check for deployment variants before editing a snippet.** Once a
  `_server/`, `_edge/`, or `_serverless/` subdirectory exists, the shortcode
  ignores the files at the top level of the snippet directory.
- **Rust snippets use `?`, not `.unwrap()`.** Use `.context("...")?` (with
  `use anyhow::Context;`) for `Option`s, a `for` loop instead of
  `.map().collect()` when the body needs `?`, and `NonZeroU32::try_from(8)?`
  instead of `NonZeroU32::new(8).unwrap()`. Keep `.unwrap()` only where the
  error type doesn't implement `std::error::Error`. When sweeping for
  `.unwrap()`, scan the existing files too, not just the diff.
- **Go snippets use the SDK's helper constructors**, for example
  `qdrant.NewQueryDocument(...)`, instead of building the nested structs by
  hand.
- **Edge snippets match the server snippet's functionality.** Don't simplify
  them, and check them against the Qdrant Edge version pinned in
  `automation/snippets/templates/`, not the `dev` branch of `qdrant`, which is
  ahead of the release. For Rust, use docs.rs for the pinned version. For
  Python, use the `qdrant_edge.pyi` stubs installed in
  `automation/snippets/templates/python/.venv`.

## Writing style

American English, Oxford commas, straight quotes. No em dashes. No directional
language: an element is not "below" or "above", because the Markdown output,
the mobile layout, and a screen reader all order things differently. Name the
thing instead.

## Before opening a pull request

```bash
automation/prompts/check-prompts.sh       # prompt rules, source only, seconds
automation/prompts/check-skill-links.sh   # skill links resolve, needs network
automation/check-content-images.sh        # blog and article front matter images exist
automation/snippets/generate-md.py        # if you touched snippets, then commit the result
```

When you are not at the repository root, stage with `git add -A` or
`git add :/`. Plain `git add .` inside `qdrant-landing/` silently misses
changes to `automation/` and `.github/`.

## Two traps in the templates

- **`.Section` returns the top-level section, not the nested one.** For
  `/documentation/agentic-tools/skills/` it is `documentation`. Gating an asset
  on it loads that asset on every documentation page, several hundred of them.
  Check the path instead.
- **`[data-theme='light'] &` does not work inside a compound selector.** Nested
  under `&__a &__b` it compiles to `.a [data-theme=light] .b`, which puts the
  attribute in descendant position where it can never match, because the theme
  attribute sits on `<html>`. Write those rules out longhand.
