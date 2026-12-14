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

A page is a folder of section files, each one's front matter naming a section
partial and filling in its parameters. You pick existing section partials. You do not write CSS, HTML, or JS for a page.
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
| Page sections | `layouts/partials/marketing-26/sections.html` renders them, from `lib/page-sections.html` (the page folder's section files, by weight) and `lib/section-data.html` (one file's front matter, keys as written) |
| Markdown output | `qdrant-landing/layouts/marketing-26/single.markdown.md` and `list.markdown.md`, through `qdrant-landing/layouts/partials/markdown-page/marketing-26.md`, with one partial per section in `qdrant-landing/layouts/partials/marketing-26/markdown/<name>.md` |
| Navbar and footer data | `qdrant-landing/data/marketing-26/site.yaml` |
| Catalog | `layouts/marketing-26/catalog/single.html`, at `/marketing-26/catalog/`, built only with `HUGO_PARAMS_CATALOG=true hugo serve`, never in production (`qdrant-landing/content/marketing-26/_content.gotmpl`) |
| Pages | The pages on this design are at their real URLs, each a folder `qdrant-landing/content/<name>/`: an `_index.md` and one front-matter-only file per section (see step 3). So far the home page (`content/_index.md`), `/blog/` and every post (the blog's cascade gives each post the `article` section, type `marketing-26/blog-post`; their Markdown output stays the old blog's, `layouts/marketing-26/blog-post/single.markdown.md`), `/cloud/`, `/resilience/`, `/qdrant-vector-database/`, `/hybrid-cloud/`, `/private-cloud/`, `/edge/`, `/serverless/`, `/pricing/`, `/contact-us/`, `/security/` (and `/security/bug-bounty-program/`, one `legal` section in its own `sections`), `/changelog/`, `/roadmap/`, `/community/`, `/events/`, `/stars/`, `/qdrant-for-startups/`, `/partners/`, `/services/`, `/integrations/`, `/about-us/`, `/customers/`, `/brand-resources/`, `/demo/`, `/subscribe/`, `/subscribe-confirmation/`, `/benchmarks/filtered-search-benchmark/` (its own `sections` in front matter; the rest of `/benchmarks/` stays old), and the legal pages (`/legal/privacy-policy/`, `/legal/terms_and_conditions/`, `/legal/impressum/`, `/legal/recruitment-privacy-policy/`: one `legal` section rendering the page's own text; `/legal/credits/` stays old). The kit's `about` page is `/about-us/`. The kit's `contact` and `startups` pages are `/contact-us/` and `/qdrant-for-startups/`. `/pricing/comparison/` keeps the old design (its own `type: marketing/pricing`). A page whose folder holds other pages (the home page, at the site's root, the blog, with its posts, pricing, security, and events) keeps its section files in `content/page-sections/<page>/`, named by its `sectionsFrom` |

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
3. **Write the page as data**, the way the old design keeps its pages: a
   folder with an `_index.md` and one front-matter-only `.md` per section,
   named by its role (`hero.md`, `demos.md`, `faq.md`), never by the section
   type, since a page can use one section several times. Parameter names
   follow the kit's props. `_index.md` (copy the rest from an existing page's):

   ```yaml
   ---
   title: Qdrant Cloud Resilience
   description: One sentence for search engines and llms.txt.
   type: marketing-26/resilience
   outputs: [html, markdown]
   cascade:
     - target: { kind: page }
       build: { list: local, render: never, publishResources: false }
   ---
   ```

   `hero.md`:

   ```yaml
   ---
   section: hero
   weight: 10
   layout: split
   kicker: Qdrant Cloud
   title: Production-Ready Resilience, Managed on Qdrant Cloud
   description: Go from single-node to fully replicated high availability.
   primary: { label: Start Free, href: "https://cloud.qdrant.io/signup" }
   secondary: { label: Read the Docs, href: /documentation/cloud/ }
   ---
   ```

   - `section` names the partial, `weight` sets the order (steps of 10, so a
     section can go between two others), and the rest is the section's params.
     The cascade makes the section files listed only by their page, never
     pages of their own.
   - Section params keep their case (`visualFrame`):
     `partials/marketing-26/lib/section-data.html` reads each file's front
     matter as written, because Hugo lowercases `.Params` keys.

   - Copy is given to you, word for word. Never invent copy, numbers, dates,
     names, or links. A missing link is `#`, and you tell the user.
   - Links to the site itself are relative, even where the kit writes them as
     full URLs: `https://qdrant.tech/blog/case-study-bayer/` becomes
     `/blog/case-study-bayer/`, in `href`s, `link`s, Markdown links, and HTML
     in the copy. This changes only the address, not the words. Other
     Qdrant hosts (`cloud.qdrant.io`, `skills.qdrant.tech`) stay full, and so
     do URLs written as text, such as the site's address in legal copy, and
     prompts for agents (`set up qdrant with https://qdrant.tech/llms.txt`).
     Where a field must hold a full URL (structured data, such as an event's
     `link`), the template makes it full with `absURL`; the content stays
     relative.
   - Existing section files are not regenerated from the kit without asking:
     see "Copying a kit page's content word for word".
   - Icons are Lucide names. Images always have `alt` (`""` only for
     decorative ones). See `marketing-26-assets`.
   - No `theme` key: the page follows the reader's theme. Sections may set
     `surface: raised`.
4. **Check the Markdown output.** Open `public/<url>/index.md` after a build.
   It must read well without the visuals: headings, copy, links, no HTML.
5. **Moving an old page?** Keep the URL. If it changes, add `aliases`. Keep
   the old page's titles, descriptions, and keywords. Wire its forms to the
   same HubSpot forms (region, portal, form id from the old page) through the
   section's `hubspot` (`contact`, `newsletter`, `signup-form`). Take the
   page's entries out of `partials/marketing/css.html` and `js.html`, but ask
   before deleting its old templates and styles: the user keeps them for now.

## How the shell works

You rarely change these, but you must not break them.

- `baseof.html` writes `<html lang="en" data-web data-context="marketing">`,
  calls `marketing-26/head.html`, renders `main`, the navbar and footer
  sections, then `marketing-26/scripts.html`. It calls
  `common/analytics/head.html` and `common/analytics/body.html`, or the page
  ships without tracking and consent.
- The navbar and footer are not section files. A page sets them in its `_index.md` with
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

- No `<script>` in templates or content except `theme-init.html`. Scripts are
  requested by the components that need them.
- No `.Section` checks to gate anything (it is the top-level section only).
- Writing style from `AGENTS.md`: American English, Oxford commas, straight
  quotes, no em dashes, no directional language ("below", "above").

## Before you say it is done

```bash
./install-and-build.sh                 # grep the unpiped output for ERROR
```

Then screenshot the page at 1440px and 390px, in both themes, next to the
Studio's version. Report what you ran and the result.

## Copying a kit page's content word for word

A long page's copy is safest generated, not retyped: copy the kit's `web/content/<page>.ts` (and the shared files it
draws from, such as `conversion.ts` or `platform.ts`) to a temporary folder, import them with Node (24+ strips the
types, but not under `node_modules`), write the exports as JSON, and turn that into the page's section files in
`content/<name>/`, converting the kit's PascalCase icon names to Lucide's kebab case and its full
`https://qdrant.tech/...` links to relative paths (step 3). Say in the
`_index.md` comment which kit files it came from. `content/cloud/` was made this way.

**Ask before changing content that is already in the repository.** The pages' Markdown is the site's content once
it exists: people edit it, and it can differ from the kit on purpose. So:

- **A new page, or a new section on a page:** convert the kit's content to section files without asking.
- **An existing section file or `_index.md`:** never overwrite it with the kit's content, not even when the kit's copy
  has changed or a generator would rewrite it. Show the user what would change (the fields and their old and new
  text) and ask first. Update only what they agree to. When the user has already said that the kit's copy should be
  applied (to that page, or to the pages being worked on), skip the question and apply it, then list what changed.
