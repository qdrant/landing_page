---
name: marketing-26-page
description: How to create or change a marketing page on the 2026 qdrant.tech design (marketing-26) by composing section partials from front matter data, and how the page shell works (baseof, head, theme, Markdown output). Use when building a new landing or product page, moving a marketing page to the new design, implementing a Qdrant Studio page or a Figma frame as a page, editing the sections of a page whose type starts with marketing-26/, changing the marketing-26 baseof or head, or when the user mentions marketing-26, the new marketing design, the brand kit, Qdrant Studio, or page sections.
metadata:
  version: "0.2-draft"
  related:
    - marketing-26-component
    - marketing-26-css
    - marketing-26-assets
---

# Building a page on the 2026 marketing design

Draft. The partials and checks named here are being built. When one does not
exist yet, tell the user instead of inventing a replacement.

marketing-26 is written from scratch. Never reuse, copy, or call anything from
the old marketing design: no `partials/marketing/`, no `assets/marketing/`, no
Bootstrap, no Sass, no old header or footer. The only shared pieces allowed are
part-neutral ones: `partials/common/analytics/`, `common/shortcode-assets/`,
and `assets/lib/`.

The look comes from the brand kit (Qdrant Studio). Read
`../marketing-26-component/references/studio-kit.md` first.

## The one rule: compose, don't create

A page is front matter that lists sections. You pick existing section partials
and fill in their parameters. You do not write CSS, HTML, or JS for a page.
When no section fits, stop and propose a change to a section (a new parameter
or slot) or a new section, with the `marketing-26-component` skill, as its own
change. There are no page-only sections.

## Where things live

Under `qdrant-landing/themes/qdrant-2024/` unless the path says otherwise:

| Piece | Path |
|---|---|
| Page templates | `layouts/marketing-26/baseof.html`, `single.html`, `list.html` |
| Shell partials | `layouts/partials/marketing-26/head.html`, `theme-init.html`, `scripts.html` |
| Sections | `layouts/partials/marketing-26/sections/<name>.html` |
| Components | `layouts/partials/marketing-26/components/<name>.html` |
| Markdown output | `qdrant-landing/layouts/marketing-26/single.markdown.md` and `qdrant-landing/layouts/partials/marketing-26/sections/<name>.md` |
| Navbar and footer data | `qdrant-landing/data/marketing-26/site.yaml` |
| Catalog | `layouts/marketing-26/catalog/single.html`, at `/marketing-26/catalog/`, built only with `HUGO_PARAMS_CATALOG=true hugo serve`, never in production (`qdrant-landing/content/marketing-26/_content.gotmpl`) |
| Preview pages | Every new page is built first at `/marketing-26/<name>/`, with the catalog only: add its name to the list in `_content.gotmpl` and its front matter to `data/marketing-26/<name>.yaml`; it is `noindex` and outside the sitemap. So far `home`, `resilience`, `blog`, `qdrant-vector-database` (the kit's Vector Search Engine page), `cloud` (Managed Cloud), `hybrid-cloud`, `private-cloud`, `edge`, `serverless`, and every published blog post at `/marketing-26/blog/<slug>/`, built from the post's own file (its front matter as params, its Markdown as the page's content), since a content adapter cannot read other pages. A page that paginates (the blog) is added as a section, since Hugo paginates only list pages. The real URLs keep the old design until all new pages move there together, in one change: each front matter then goes into a content file at the real URL, with `type: marketing-26/<section>` and its `cascade` |

## Steps

1. **Find the sections.** List `layouts/partials/marketing-26/sections/` and
   read each header comment: it is the contract. Their names match the kit's
   sections. If the design is a kit page (`web/pages/<page>.tsx` in
   `node_modules/qdrant-brand-kit/`), it already tells you which sections, in
   what order, and its copy is in `web/content/<page>.ts`.
2. **Opt the section in.** In `content/<section>/_index.md`:

   ```yaml
   type: marketing-26/<section>
   cascade:
     type: marketing-26/<section>
   ```

   Both lines, or the pages inside fall back to `layouts/_default/`.
3. **Write the page as data.** Parameter names follow the kit's props:

   ```yaml
   ---
   title: Production-Ready Resilience, Managed on Qdrant Cloud
   description: One sentence for search engines and llms.txt.
   sections:
     - section: hero
       layout: split
       kicker: Qdrant Cloud
       title: Production-Ready Resilience, Managed on Qdrant Cloud
       description: Go from single-node to fully replicated high availability.
       primary: { label: Start Free, href: "https://cloud.qdrant.io/signup" }
       secondary: { label: Read the Docs, href: /documentation/cloud/ }
       visual: { image: /images/resilience/console.png, alt: "Cluster creation form in the Qdrant Cloud Console" }
     - section: feature-grid
       surface: raised
       header: { kicker: How it works, title: How Resilience Works on Qdrant Cloud }
       items:
         - { icon: copy, title: Replication, text: Equal copies of every shard. }
   ---
   ```

   - Copy is given to you, word for word. Never invent copy, numbers, dates,
     names, or links. A missing link is `#`, and you tell the user.
   - Icons are Lucide names. Images always have `alt` (`""` only for
     decorative ones). See `marketing-26-assets`.
   - No `theme` key: the page follows the reader's theme. Sections may set
     `surface: raised`.
4. **Check the Markdown output.** Open `public/<url>/index.md` after a build.
   It must read well without the visuals: headings, copy, links, no HTML.
5. **Moving an old page?** Keep the URL. If it changes, add `aliases`. Delete
   the old page's templates and styles in the same change when nothing else
   uses them.

## How the shell works

You rarely change these, but you must not break them.

- `baseof.html` writes `<html lang="en" data-web data-context="marketing">`,
  calls `marketing-26/head.html`, renders `main`, the navbar and footer
  sections, then `marketing-26/scripts.html`. It calls
  `common/analytics/head.html` and `common/analytics/body.html`, or the page
  ships without tracking and consent.
- The navbar and footer are not in `sections:`. A page sets them with
  `navbar: { variant: full | minimal, sticky: true }` and
  `footer: { variant: full | minimal }` (minimal for paid landing pages).
  `noindex: true` adds a robots noindex meta.
- **Theme.** Dark by default. The reader's saved choice wins, then the OS
  setting (`prefers-color-scheme: light` gives light), then dark.
  `theme-init.html` is the one inline script allowed: it runs first in
  `<head>` and sets `data-theme` on `<html>` before the first paint, so there
  is no flash of the wrong theme. The choice is saved in `localStorage` under
  `theme` (`light`, `dark`, or `auto`), the same key the documentation uses,
  so a reader's choice carries across the site. Without JS the page is dark.
- The viewport meta never contains `maximum-scale` or `user-scalable=no`.
- `baseof.html` starts `<body>` with a "Skip to content" link to `main`, and
  the page has one `h1` (the hero's or page header's title) with headings in
  order after it. Component-level accessibility is in `marketing-26-component`.
- One stylesheet per page (`marketing-26/css/main.css`), plus shortcode CSS
  only on pages that use the shortcode.

## Hard rules

- No `style=""`, except setting a custom property from data
  (`style="--progress: 42%"`).
- No `<script>` in templates or content except `theme-init.html`. Scripts are
  requested by the components that need them.
- No `<svg>` or `<img>` literals: the icon and image partials.
- No `.Section` checks to gate anything (it is the top-level section only).
- Writing style from `AGENTS.md`: American English, Oxford commas, straight
  quotes, no em dashes, no directional language ("below", "above").

## Before you say it is done

```bash
./install-and-build.sh                 # grep the unpiped output for ERROR
automation/check-marketing-26.sh       # lint, budgets, template rules
```

Then screenshot the page at 1440px and 390px, in both themes, next to the
Studio's version. If a script does not exist yet, say so instead of skipping
it. Report what you ran and the result.

## Copying a kit page's content word for word

A long page's copy is safest generated, not retyped: copy the kit's `web/content/<page>.ts` (and the shared files it
draws from, such as `conversion.ts` or `platform.ts`) to a temporary folder, import them with Node (24+ strips the
types, but not under `node_modules`), write the exports as JSON, and turn that into the page's
`data/marketing-26/<name>.yaml`, converting the kit's PascalCase icon names to Lucide's kebab case. Say in the
file's comment which kit files it came from. `data/marketing-26/cloud.yaml` was made this way.
