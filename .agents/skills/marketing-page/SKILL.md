---
name: marketing-page
description: How to add, change, or move a marketing page on the 2026 qdrant.tech design (marketing) by composing section partials from front matter data, how to bring a page's copy from the brand kit or compare it with the kit, and how the page shell works (baseof, head, theme, navbar and footer options, Markdown output). Use when adding a new page (from a kit page, a Qdrant Studio design, or a Figma frame), moving an old marketing page to the new design, editing the sections or copy of a page whose type starts with marketing/, comparing a page with the kit or the Studio, changing the marketing baseof or head, or when the user mentions marketing, the new marketing design, the brand kit, Qdrant Studio, or page sections.
metadata:
  version: "0.3-draft"
  related:
    - marketing-component
    - marketing-css
    - marketing-assets
    - marketing-kit-update
---

# Pages on the 2026 marketing design

If a partial or check named here doesn't exist, say so instead of inventing a
replacement.

marketing is written from scratch. Never reuse, copy, or call anything from
the old marketing design: no `partials/marketing/`, no `assets/marketing/`, no
Bootstrap, no Sass, no old header or footer. The only shared pieces allowed are
part-neutral ones: `partials/common/analytics/`, `common/shortcode-assets/`,
and `assets/lib/`.

The look comes from the brand kit (Qdrant Studio). Read
`../marketing-component/references/studio-kit.md` first.

## The one rule: compose, don't create

A page is data: section files whose front matter names a section partial and
fills in its parameters. You pick existing sections. You don't write CSS,
HTML, or JS for a page. When no section fits, stop and propose a change to a
section (a new parameter or slot) or a new section, with the
`marketing-component` skill, as its own change. There are no page-only
sections.

## Where things live

Under `qdrant-landing/themes/qdrant-2024/` unless the path says otherwise:

| Piece | Path |
|---|---|
| Page templates | `layouts/marketing/baseof.html`, `single.html`, `list.html` |
| Shell partials | `layouts/partials/marketing/head.html`, `theme-init.html`, `scripts.html`, `shell-start.html`, `shell-end.html` |
| Sections | `layouts/partials/marketing/sections/<name>.html`. Each one's header comment is its contract |
| Page sections | `layouts/partials/marketing/sections.html` renders them, from `lib/page-sections.html` (which files) and `lib/section-data.html` (one file's front matter, keys as written) |
| Markdown output | `qdrant-landing/layouts/marketing/single.markdown.md` and `list.markdown.md`, through `qdrant-landing/layouts/partials/markdown-page/marketing.md`, with one partial per section in `qdrant-landing/layouts/partials/marketing/markdown/<name>.md` |
| Navbar and footer data | `qdrant-landing/data/marketing/site.yaml` |
| Catalog | `/marketing/catalog/`, built only with `HUGO_PARAMS_CATALOG=true hugo serve`, never in production |
| Pages | `qdrant-landing/content/<name>/`, at their real URLs |

To list the pages already on this design:
`grep -l "type: marketing/" qdrant-landing/content/*/_index.md qdrant-landing/content/*/*/index.md`.

### How a page lists its sections

`lib/page-sections.html` takes the first of these:

1. **`sections:` in the page's front matter**, a list of section entries. For
   pages that are one or two sections around their own text: blog posts (the
   blog's cascade gives each the `article` section), the legal pages, and the
   Bug Bounty page (one `legal` section rendering the page's own Markdown).
2. **`sectionsFrom: /page-sections/<page>`**, when the page's folder holds
   other pages, so its section files can't live in it: the home page, the
   blog, pricing, security, and events. Their section files are in
   `content/page-sections/<page>/`.
3. **Otherwise, the page's own folder**: an `_index.md` and one
   front-matter-only `.md` per section, in the order of their `weight`. The
   usual case.

## Adding a page

1. **Check that it's ready.** A kit page is ready when the kit's page list
   (`studio/lib/web-pages.ts` in `node_modules/qdrant-brand-kit/`) doesn't
   label it a draft and its source (`web/pages/<page>.tsx`) isn't marked
   "DRAFT" or "proposal". Build a draft only when the user asks for that
   draft by name.
2. **Choose the URL.** The kit's page names aren't always the site's URLs: the
   kit's `about` is `/about-us/`, `contact` is `/contact-us/`, and `startups`
   is `/qdrant-for-startups/`. If an old-design page already lives at the URL,
   this is a move: also follow "Moving an old page".
3. **Find the sections.** A kit page's `web/pages/<page>.tsx` tells you which
   sections, in what order, and with which variants. Every one must exist in
   `layouts/partials/marketing/sections/`. If one is missing, port it first
   with `marketing-component`, as its own change.
4. **Opt the section in.** In `content/<name>/_index.md`:

   ```yaml
   type: marketing/<name>
   cascade:
     type: marketing/<name>
   ```

   Both lines, or the pages inside fall back to `layouts/_default/`.
5. **Write the page as data.** `_index.md` (copy the rest from an existing
   page's, and say in its comment which kit files it follows):

   ```yaml
   ---
   title: Qdrant Cloud Resilience
   description: One sentence for search engines and llms.txt.
   type: marketing/resilience
   outputs: [html, markdown]
   cascade:
     - target: { kind: page }
       build: { list: local, render: never, publishResources: false }
   ---
   ```

   One file per section, named by its role (`hero.md`, `demos.md`, `faq.md`),
   never by the section type, since a page can use a section several times.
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
     section can go between two others), and the rest are the section's
     parameters, named after the kit's props. The cascade keeps section files
     from becoming pages of their own.
   - Parameters keep their case (`visualFrame`): `lib/section-data.html` reads
     each file's front matter as written, because Hugo lowercases `.Params`.
   - Icons are Lucide names, and images have `alt` (`""` only for decorative
     ones). See `marketing-assets`.
   - No `theme` key: every marketing page is dark for now (see "Theme"). Sections may set
     `surface: raised`.
6. **Fill in the copy.** It's given to you, word for word: from the user, or
   from the kit (see "Copying a kit page's content"). Never invent copy,
   numbers, dates, names, or links. A missing link is `#`, and you tell the
   user.
   - Links to the site itself are relative, even where the kit writes them as
     full URLs: `https://qdrant.tech/blog/case-study-bayer/` becomes
     `/blog/case-study-bayer/`, in `href`s, `link`s, Markdown links, and HTML
     in the copy. Only the address changes, not the words. Other Qdrant hosts
     (`cloud.qdrant.io`, `skills.qdrant.tech`) stay full, and so do URLs
     written as text (the site's address in legal copy, prompts for agents).
     Where a field must hold a full URL (structured data, such as an event's
     `link`), the template makes it full with `absURL`; the content stays
     relative.
7. **Set the shell options** in `_index.md` if the page needs them (see "The
   page shell"): a paid landing page's navbar and minimal footer, journey
   tracking, an announcement.
8. **Wire the forms** through the section's `hubspot` parameter (`contact`,
   `newsletter`, `signup-form`): region, portal, and form id, from the user or
   from the old page.
9. **Indexing.** Pages are indexed. Set `noindex: true` or
   `sitemapExclude: true` only when the user asks.
10. **Links to the page.** Adding it to the navbar or the footer changes
    `data/marketing/site.yaml`, which follows the kit's `web/content/site.ts`.
    Do it only when the kit's menus have the page or the user asks.
11. **Check it** (the end of this skill).

## Changing a page

- Edit the section files. To add a section, add a file with a `weight`
  between its neighbors'. To remove one, delete its file.
- Copy in the repository is the site's content: people edit it, and it can
  differ from the kit on purpose. Change only what you were asked to.
- If a change needs something no section can do, that's a section change
  (`marketing-component`), not a page change.

## Moving an old page

- Keep the URL. If it has to change, add `aliases` in the new page's front
  matter.
- Keep the old page's title, description, and keywords unless the user gives
  new ones.
- Wire the forms to the same HubSpot forms as the old page.
- Take the page's entries out of `partials/marketing/css.html` and `js.html`.
- The old design's templates and styles stay until the old design is removed
  as a whole. Ask before deleting any of them.

## Copying a kit page's content

A long page's copy is safest generated, not retyped: copy the kit's
`web/content/<page>.ts` (and the shared files it draws from, such as
`conversion.ts` or `platform.ts`) to a temporary folder, import them with Node
(24+ strips the types, but not under `node_modules`), write the exports as
JSON, and turn that into the page's section files. Convert the kit's PascalCase
icon names to Lucide's kebab case, and its full `https://qdrant.tech/...` links
to relative paths. `content/cloud/` was made this way.

**Ask before changing content that already exists.**

- **A new page, or a new section on a page:** convert the kit's content
  without asking.
- **An existing section file or `_index.md`:** never overwrite it with the
  kit's content, even when the kit's copy changed. Show the user what would
  change (the fields, with old and new text) and ask. Update only what they
  agree to. If the user already said the kit's copy should be applied to the
  pages being worked on, apply it, then list what changed.

## Comparing a page with the kit

To answer "is our copy different from the kit's?" or "what changed?":

1. Get the text of both. The Studio's page is
   `https://qdrant-brand-studio.netlify.app/pages/<page>` (the kit's latest
   `main`, which can be ahead of our pin); its copy is in `web/content/` too.
   Render both pages with Playwright and take the text inside the page's
   `<main>`. Open accordions and switch tabs first: the Studio renders closed
   accordion panels and hidden tabs out of the page. Leave out the navbar and
   footer.
2. Compare by line or sentence, ignoring case set by CSS (the Studio's
   uppercase labels) and screen reader text such as "(opens in a new tab)".
3. For each difference, find out whether it's on purpose:
   `git log` and `git blame` on the section file show who changed it, and
   why.
4. Report the differences by section, with who changed our side. Don't change
   anything unless the user asks.

## The page shell

You rarely change it, but you must not break it.

- `baseof.html` writes `<html lang="en" data-web data-context="marketing">`,
  renders the navbar, `main`, and the footer, and calls
  `common/analytics/head.html` and `common/analytics/body.html`, or the page
  ships without tracking and consent.
- Front matter it reads, in `_index.md` (the full list is in `baseof.html`'s
  comment):
  - `navbar`: one bar for every page. `paid: true` gives the paid header (no
    menus, one ask) with `start: { label, href }`; `featured` puts a release
    card in the first menu.
  - `footer`: `variant: full` (default) or `minimal` (paid landing pages);
    `newsletter: false` drops the full footer's sign-up, on a page that is the
    sign-up.
  - `announcement: { text, tag?, link? }`: one line before the navbar.
  - `journeyTracking: true`: Segment click, scroll, and section-view tracking.
  - `noindex: true`: a robots `noindex` meta.
- **Theme.** Dark only, on purpose, until marketing gets a theme switch
  (decided 2026-12-16). `theme-init.html`, the one inline script, sets
  `data-theme="dark"` on `<html>` before the first paint, whatever the OS
  setting or a choice saved by the documentation's theme switch. Don't change
  that, or let a kit update change it, until the team asks. Without JS the
  page is dark too. The catalog is the exception: there the reader's saved
  choice wins (`theme` in `localStorage`: `light`, `dark`, or `auto`), then
  the OS setting, then dark, so its theme buttons can check both themes.
- The viewport meta never contains `maximum-scale` or `user-scalable=no`.
- `<body>` starts with a "Skip to content" link to `main`. A page has one `h1`
  (the hero's or the page header's title), with headings in order after it.
- One stylesheet per page (`marketing/css/main.css`), plus shortcode CSS
  only on pages that use the shortcode.

## Hard rules

- No `<script>` in templates or content except `theme-init.html`. Scripts are
  requested by the components that need them.
- No `.Section` checks to gate anything (it's the top-level section only).
- Writing style from `AGENTS.md`: American English, Oxford commas, straight
  quotes, no em dashes, no directional language ("below", "above").

## Check

The shared checks in `../marketing-component/references/studio-kit.md`,
on the page and next to the Studio's version of it. For a moved page, also
check that its old URL, title, and forms still work.
