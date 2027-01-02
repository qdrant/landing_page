---
name: marketing-component
description: How to add or change a section or component partial for the 2026 qdrant.tech marketing design (marketing) by recreating it from Qdrant Studio in plain Hugo, CSS, and minimal JS - its contract, CSS, optional behavior, accessibility (reproducing what Base UI gives the Studio's components, with native HTML and custom elements), Markdown variant, catalog entry, and visual check against the Studio. Also use when making a marketing component keyboard or screen reader accessible, or when the user mentions ARIA, keyboard navigation, focus, or WCAG for the new design. Use when a page needs a section or UI element the marketing catalog does not have, when editing a partial under layouts/partials/marketing/, when recreating a Studio section or design system component (hero, feature grid, button, card, tabs), when deciding whether something needs JS or React, when the kit lacks something a page needs or has a bug to work around (a temporary stand-in), or when the user mentions a new component, section, block, or brand kit element for the new marketing pages.
metadata:
  version: "0.3-draft"
  related:
    - marketing-page
    - marketing-css
    - marketing-assets
    - marketing-kit-update
---

# Adding a section or component to marketing

Draft. If a helper named here does not exist yet, say so.

Read `references/studio-kit.md` first. The brand kit is the visual spec. We
recreate its look in Hugo templates and plain CSS, written from scratch.
Never copy its React code or Tailwind classes, and never copy anything from
the old marketing design (`partials/marketing/`, `assets/marketing/`).

## First, make sure you need one

Search `layouts/partials/marketing/` and the catalog for something that
does the job, maybe with one more parameter. Extend before you add. A section
is a reusable block named after the Studio section (`feature-grid`), never
after a page (`resilience-hero`).

## Sections and components

- **Section**: a full-width block of a page, one section file in the page's
  folder (`marketing-page`). One per kit section, same name. It owns its surface, its
  vertical padding, and its effects.
- **Component**: a smaller piece used by sections: `button`, `badge`, `card`,
  `icon-tile`, `tabs`, `kicker`, `node`. Named after the kit's design
  system component when one exists. Components never carry effects.

## The pieces

Under `qdrant-landing/themes/qdrant-2024/` unless the path says otherwise:

| Piece | Path |
|---|---|
| Template | `layouts/partials/marketing/sections/<name>.html` or `components/<name>.html` |
| CSS | `assets/marketing/css/sections/<name>.css` or `components/<name>.css`, imported from `main.css` |
| JS, only if needed | `assets/marketing/js/<name>.js` |
| Markdown variant (sections) | `qdrant-landing/layouts/partials/marketing/markdown/<name>.md` |
| Catalog entry | Shown with `HUGO_PARAMS_CATALOG=true hugo serve`. The catalog follows the kit's canvas: categories, sections, and variants come from the pinned kit's `web/registry` (`partials/marketing/catalog/kit-registry.html`), and a variant without an example says it is not ported. Add the example under the kit's section and variant ids in `qdrant-landing/data/marketing/catalog.yaml`: `from` a preview page's section file, as `{ page: <page>/<file>, section: <name> }` (preferred: the real use), an inline `entry`, a `block`, or a `note`; options the kit has no variant for go under `more`. Shared components (not sections): `partials/marketing/catalog/components.html` |

## What exists

Check before you build. Under `layouts/partials/marketing/`:

| Partial | What it is |
|---|---|
| `components/button.html` | The design system's Button: `primary`, `secondary`, `ghost`, `outline`; sizes `default`, `sm`, `lg`, `icon`, `icon-sm`; a link with `href`, else a `<button>`. The brand rule (`lib/brand-rank.html`): a secondary link to sign up (`cloud.qdrant.io`), `/contact-us`, or log in becomes primary unless `decided: true`; a group of buttons goes through `lib/action-group.html`, where the top-ranked one leads and other primaries step down |
| `components/badge.html` | The outline Badge, optionally mono |
| `components/icon-tile.html` | A Lucide icon on an indigo tile (the kit, 2026-12-15: every icon indigo; `tone: error`, red, only for what's wrong or against); sizes `xs`, `sm`, `md`, `lg`; `number` puts a mono number ("01") in the icon's place, in the family's text step (the steps) |
| `components/logo.html` | The logo for the current theme |
| `components/mono-image.html` | A one-color SVG in the text color |
| `components/hubspot-form.html` | A HubSpot form in the design system's look |
| `components/customer-logo.html` | A customer logo from the kit, mono by default, `balance` to size by area, `version: color` for its color file (nothing when it has none) |
| `components/copy-snippet.html` | One line to copy: a command (`language` colors it) or a prompt for `agents`; its button is the copy button |
| `components/copy-button.html` | The website's copy button (the kit's CopyButton): every piece of code a visitor might run or paste has one. Copies `text`, else the visible `<pre>` in the nearest `[data-copy-root]`; a check in teal (`--web-success`) for two seconds, a hidden-textarea fallback where the Clipboard API fails, an x in the error color when the copy fails, announced politely (`js/copy-button.js`). Never inside a `partialCached` partial |
| `components/code-panel.html` | Code in a window frame, colored by the kit's tokenizer (`<qd-code>`), with the copy button |
| `lib/code-lines.html` | Code as one span per line for a `<pre class="web-code">` (the kit's Code `block` mode): long lines wrap instead of scrolling, the wrapped part hanging two characters in. Every code plate uses it |
| `components/brand-logo.html`, `lib/brand-logos.html` | A partner's, an integration's, or an investor's logo by its id in the kit's `web/content/brand-logos.ts` (`partners/aws`, `integrations/n8n`, `investors/avp`), in the text color, at an even optical size (`area`, `max`). Renders nothing for an unknown id, so the caller shows the name; `lib/brand-logos.html` (partialCached) lists the ids |
| `lib/filter-tabs.html`, `lib/product-mark.html`, `lib/product-dot.html`, `lib/product-tag.html` | The kit's product filter (`web/lib/product-filter.tsx`): a row of filter tabs with counts and product marks (a hexagon in the product's tone, `amaranth` included; `product-dot` now delegates to it), run by `<qd-product-filter>` (`js/product-filter.js`; hidden without JS, every item shows); a product's tag is a tinted pill (`web-tone-tag`), `bare` without the mark. Used by the changelog feed and the roadmap |
| `js/tab-row.js` | Keeps a row of tabs on one line on phones, scrolling and swiping (the integrations directory, the changelog feed, the benchmark chart, code snippets) |
| `components/search-field.html` | The kit's search field; opens the site's qdrant-page-search dialog, restyled as the design system's Command dialog (`js/search-field.js`); 40px tall |
| `components/post-card.html` | A blog post (a Hugo page), no card: its image in a framed plate (16:9, 4:3 in `row`), then its text straight on the section; `md`, `lg`, `row`; the excerpt runs the full width; its old preview image (`lib/post-image.html`) |
| `components/authors.html`, `components/avatar.html` | A post's authors with GitHub pictures (logins read from the kit's `web/content/authors.ts` by `lib/github-logins.html`); the design system's Avatar |
| `components/pagination.html` | The design system's Pagination, for Hugo's `page/N/` URLs |
| `lib/inline.html` | `code`, **bold**, and [links](href) in a line of content, as the kit's `Inline` |
| `icon.html` | A Lucide icon (`marketing-assets`) |
| `lib/rails.html` | A section's rails and junctions |
| `require-js.html` | Asks for a script module on this page |
| `components/arrow-buttons.html` | Two 40px plate buttons (`data-step` -1 and 1, `data-arrow-buttons`), hidden until a script runs them: the card slider's and the carousel's, in a heading's `actionsHTML` (the kit's `CarouselButtons`) |
| `components/section-header.html` | The heading block (`superHeading`, `size: body`): kicker with its cube (`lib/cube.html`), title (h1 or h2), lead, actions (through `lib/action-group.html`); `stacked`, `split`, `action`, split gap `--web-split-gap`; a left-aligned h2 block wraps at the reading measure (`--web-measure`), a centered one grows wider; a left h2 without a description is wide (`data-wide`): the title at its own measure, and split becomes action. The `.text-xl`, `.text-lead`, `.text-body`, `.text-small` classes stop at the measure too (`max-inline-size: none` for table cells and one-line rows) |
| `components/arrow-link.html` | A text link whose chevron turns into an arrow; `download` makes it download its file |
| `components/png-download.html` | "Download PNG": an arrow link to an SVG that `<qd-png-download>` (`js/png-download.js`) draws at 8x on a canvas and saves as a PNG; without JS it downloads the SVG (the kit's `PngDownload`). Never inside a `partialCached` partial |
| `components/feature-points.html`, `lib/feature-point.html` | A feature's labeled points; one point with its icon tile |
| `lib/visual.html` | Renders a `visual: { name, ... }` slot from `visuals/<name>.html` |
| `visuals/` | Product screens (`console-*`, `web-ui`), `cluster-diagram`, `zone-globe` (canvas), `diagram` (the kit's canvas diagrams; `width: full` and a `label` for a card's cover), `drawing` (the kit's static SVG drawings, `<qd-drawing>`), `code-panel`, `compliance-badges`, `logo-chips` |
| `patterns/depth-haze.html` | The approved card surface pattern (WebGL), for `cardPattern` |
| `components/tabs.css` (`.tab`, `.tab-list` with `web-tray`, `.tab-bar`) | The website's one tab pill (the kit's `lib/tabs.ts`): every row of tabs or toggles uses it |
| `lib/section-patterns.html` | A section's background patterns as its first layer (the kit's Section `pattern`); ported: `space` (`patterns/space.html`, `js/space.js`, the kit's file imported unmodified) |
| `visuals/web-ui.html`, `lib/browser-window.html` | The Qdrant Web UI (`<qd-web-ui>`, `js/web-ui.js`) in the kit's glass browser window (`<qd-browser-window>`: the website tray's look, scaled to fit, keeping its size when a visitor clicks inside, faded at the bottom). Insets wrap their screen in `<qd-clean-cut>` (`js/clean-cut.js`, the kit's `clean-cut.ts`), so a cut edge never slices a control and fades into the frame. A hand port of the kit's `product/web-ui` (React there), data in `data/marketing/web-ui.yaml`: update it by hand when the kit's product app changes. The kit's rule is that product screens are the whole app in a browser window |
| `visuals/deployment-options.html` | Where each deployment runs (the kit's DeploymentOptions, HTML in the scene's colors), ported by hand |
| `visuals/console-app.html` | Cloud Console screens in the browser window (`<qd-console-app>`, `js/console-app.js`): `create-cluster` (settings and summary, with the kit's form rules) and `metrics` (charts drawn at build time, hover and keyboard readout). A hand port of the kit's `product/console`, data in `data/marketing/console.yaml`; links to other screens are inert. Resilience's screens (`visuals/console-cluster-setup.html`, `console-cluster-overview.html`, `console-backup-schedule.html`) frame the same port's parts: `lib/console-create-cluster.html`, `lib/console-cluster-overview.html` (the cluster's Overview tab), `lib/console-backup-schedule.html` (the backup schedule card), with the cluster header and tabs shared through `lib/console-cluster-header.html` |
| `visuals/vector-planet.html` | The Home hero's planet (the kit's `VectorPlanet`, drawn by `js/diagrams.js`), sized to reach past its column from lg |
| `patterns/pixel-drift.html` | The kit's Pixel drift (an exploration), filling a parent the caller positions; `open` for the version without its own fade (the bento's tall tile) |
| `sections/navbar.html`, `lib/navbar-panel.html`, `sections/footer.html` | Rendered by the baseof; data in `data/marketing/site.yaml`. The footer (`full`, `minimal`; no signature): the badges under a mono "Compliance" label and the newsletter (its heading over the field, no paragraph, no card) split by a hairline at the center. The navbar takes `featured` (a release card in the first panel), `openMenu` (a menu open from the start, for previews), and `id` (an id prefix for a second navbar on a page); one bar, sticky below lg, with the phone menu a full-screen modal `<dialog>`; the catalog shows its variants as blocks |
| `sections/hero.html` | `centered`, `split`, `wide` (title 60% beside text and actions 40% from xl, then the media across the container); pills, note, trust, visual; `media: code` (a code panel filling the slot, the kit's Split with code) |
| `sections/feature-grid.html` | `cards`, `cells`, `index` (heading held on the left, rows on the right), `listing` (rows grouped by tag with a count: icon, mono name, points joined by dots); markers (numbers 40px in the text color in cards and cells; `marker: none`); `items: []` for a heading-only band; no header for a bare grid; wide cards with a side or centered visual; title links, several links (a link's `download`, or `png` for a PNG drawn from its SVG); a `cover` across a card's top (a demo's diagram or a drawing); an item's `plain` (on the page, not a card); `header.layout` (`split`, `split-top`, `action`, `action-top`) |
| `sections/feature-rows.html` | `closing { text, action }` (a split header with the primary action); alternating rows with framed visuals and an optional card pattern; titles in `heading-row` (one step under the H2), no numbers; a row's `title` is optional and its `text` splits into paragraphs on blank lines (About's story beside `visuals/photo.html`); a row's link is a secondary button; `split: form` (the rows on the signup form's columns, its visual as wide as the form) |
| `sections/anchor-nav.html` | Sticky in-page tabs with scroll-spy (`js/anchor-nav.js`) |
| `sections/comparison-table.html`, `lib/comparison-cell.html` | `plans`, `versus`, `matrix`; a cell is a check, a dash, `{ text, link }`, or words |
| `sections/with-without.html` | When to use a product and when not to: two plates of checks (teal) and x marks (the error color, red), a note and an action under them. One layout |
| `sections/signup-form.html` | `application` (benefits on hairlines, each icon's tile where the waitlist has its number), `waitlist` (numbered reasons on hairlines, each number centered on its title's first line), or, with no benefits, the heading beside the form, sticky from lg; the form (or the HubSpot plate) in a tray, 96px from the content beside it from lg |
| `components/site-form.html` | The site's forms on a plate in a tray (the kit's `SiteForm`, `.site-form-tray`): the design system's Input, Textarea, NativeSelect, and Checkbox drawn natively; `radio` (tab pills in a tray, none chosen at first) and `choices` (checkboxes; a required group is checked on submit by `js/site-form.js`, so pass `page`). Not wired, as the kit's (`method="dialog"` submits nowhere, required fields still checked); a page connects it to the site's HubSpot form through its section's `hubspot` |
| `sections/case-studies.html` | `cards` (a customer logo instead of the name with `logo`; the figure and its label one 24px heading), `featured` (the media 9:8 from lg from a `visual`; without one the media column is left out, since the kit's placeholder never ships; the story's `logo` a customer logo id, 30px; logo and summary at the top, figures and link at the bottom; no quote). Figures and logos in the text color |
| `sections/faq.html` | `split` (default), `categories` (the heading and a menu of the categories, sticky from lg, following the scroll through `js/contents.js`; every category's questions under an h3), on `<details>` (`lib/faq-questions.html`) |
| `sections/cta.html` | `centered`, `panel`, `band`, `command` (the title at a prompt in a terminal window with a blinking caret); two actions go through `lib/action-group.html` |
| `sections/logo-cloud.html` | `row`, `grid` (columns from the logo count, the last cell spans), `wall` (six across, own colors on hover), `marquee`; `split` (the intro and action on the left, a few logos in small cards on the right); `label`, `intro` (an h2 in the h6 style), `action` above the logos; a customer `logo` or a partner's or integration's `brand` |
| `sections/stats.html`, `lib/stats-card.html`, `lib/stats-result.html` | `cells`, `cards` (a card's `value` is optional), `slider` (`<qd-card-slider>`, `js/card-slider.js`: result cards scrolled one at a time by the arrow buttons in the heading); cells with a logo or text are result cells (an arrow on hover when linked); two cards with a header sit beside the heading; figures in the text color |
| `sections/bento.html`, `lib/bento-cards.html` | `checklist` (the checklist tile beside captioned visual tiles); `cards`: 4 to 6 cards arranged by count on six columns, media on the large ones, a bare 20px icon beside each title; a card's `tag`, `link`, and own `visual`; the header optional for cards (`label` names the section instead), `media: false` for no placeholder |
| `sections/testimonials.html` | `single` (a square opening quote mark in indigo), `wall`, `metric` (quote beside its result in a hairline grid), `lead` (the first quote on a plate beside its 4:3 logo box, then up to three cards; a quote with a `link` is a whole-card link); the large quote H6 then H5 from lg, one weight under the headings |
| `sections/feature-tabs.html` | `vertical`, `top` (`js/tabs.js`) |
| `sections/article.html` | A blog post (the kit's Article): header, hero, the page's own content as Prose, sticky "On this page" (`js/contents.js`), share links, the author's bio; `status` chip, `facts` (Detected, Last updated), `history` (a note callout), `back` link; `from: advisory` reads a security advisory's front matter (the kit's advisory page); from lg the 600px text column and the contents centered together, 96px apart; bullets in the text color |
| `layouts/marketing/_markup/render-codeblock.html`, `lib/code-language.html` | Code fences on marketing pages: a plate with the language's name in its title bar; the kit's tokenizer for its languages, Hugo's highlighter mapped to the same roles for the rest. Consecutive fences become one plate with a tab per language (`<qd-code-group>`, `js/code-group.js`): the old design's language switcher, synced across the page and remembered under `preferred-lang`, the documentation's key |
| `layouts/marketing/_shortcodes/code-snippet.html` | The `code-snippet` shortcode on marketing pages: the documentation's snippet files, order, and deployment types, rendered through the code fence hook so they join into one tabbed plate; deployment type pills (`<qd-code-snippet>`). The Markdown output keeps `layouts/shortcodes/code-snippet.markdown.md` |
| `layouts/marketing/_shortcodes/quote.html` | The `quote` shortcode on marketing pages, as the kit's Prose quote |
| `sections/steps.html` | `row` (`header.layout: split`, the text and button beside the heading), `list` (heading sticks from lg; the steps start level with the title). Each step's number on an icon tile in tone order (`icon-tile` `number`, 01 indigo, 02 teal, 03 blue), 8px clear of the line (`web-tile-clear`); a `label` only when given |
| `sections/group.html` | Sections kept in one element, so a sticky one (the anchor nav) sticks only while the group is on screen; its Markdown renders its children |
| `components/code-tabs.html`, `visuals/code-tabs.html` | The same code in several forms, tab pills in the code panel's bar (the kit's `CodeTabs`) |
| `sections/blog-grid.html` | The site's own posts from a content section, selected as the live blog selects them: `featured` (the posts beside the lead one between hairlines), `grid` (paginated; columns 24px apart, rows 48px) |
| `sections/announcement-bar.html` | One line before the navbar: `release` (the tag in a badge on the icon tile's indigo tint) or `plain`; the line is the link, as wide as its words (the kit's 1.4), on the raised surface. On no page yet: it's there for marketing to use when needed (the team, 2026-12-21: not on the home, though the kit shows it there). A page sets it with `announcement` in its front matter, and the shell renders it before the navbar |
| `sections/page-header.html` | The opener of an index or inner page: `simple` (up to two actions; `align: center`), `split` (the heading beside its text, full width) or `search` (centered, the site's search field); compact, with rails |
| `sections/not-found.html` | The 404 page (`layouts/404.html`, copy in `content/headless/not-found.md`): the code in dust with a ship that follows the pointer (`js/dust-404.js`), a hint, the message as H1, a help line with links, two large buttons |
| `sections/code-showcase.html`, `lib/code-showcase-language.html` | `split` (the response beside the code from lg), `aside` (heading at the start); language tabs on a plate with the file name in the bar (`js/tabs.js`), code colored by `<qd-code>` |
| `sections/install-command.html` | `terminal` (centered heading over a terminal window, with what runs once it's up), `inline` (heading and arrow links beside one plate per command); each command copyable with the copy button, line breaks kept |
| `sections/sdk-grid.html`, `lib/sdk-grid-*.html` | `grid` (a hairline `web-grid`, the cells sharing their rows by subgrid), `tabs` (one tab per language on a plate); each name after its language's `marks`, brandmarks on 32px bordered tiles (`lib/sdk-grid-name.html`, `lib/brand-mark.html`, which reads the pinned kit's `diagrams/kit/brand-data.ts` at build time) |
| `sections/benchmark-chart.html`, `lib/benchmark-chart-switch.html` | `bars`: dataset tabs, metric and precision switches (radios, `js/benchmark-chart.js`), every combination drawn at build time as a ranked list, Qdrant in amaranth (`--web-chart-qdrant`), the rest `--web-chart-other`; `header` optional, `switchLabels`, `stopLabels` (named stops, as the filtered search benchmark's runs), facts, units, and threads only when given, `notes` as prose under the chart (`lib/prose.html`); a table per dataset in Markdown |
| `sections/architecture-diagram.html`, `lib/architecture-diagram-*.html` | `hybrid`: control and data planes as plates, parts as plain tiles (no nodes on their edges), numbered links whose tags are tinted by number (`web-tone-tag`: 01 indigo, 02 teal, 03 blue, 04 purple), a legend; HTML, stacking below lg |
| `sections/security-compliance.html`, `lib/security-compliance-trust.html` | `grid` (controls in a hairline grid, then the Trust Center line), `split` (a checklist beside the Trust Center); badges through mono-image |
| `sections/pricing-tiers.html`, `lib/pricing-tiers-features.html` | `grid` (tiers in a hairline grid, the highlighted one marked, group tab pills, `js/tabs.js`), `enterprise` (wide cards with labeled lists); the calculator line. A tier's head, button, and list are subgrid rows, so buttons and lists line up |
| `sections/pricing-calculator.html`, `lib/pricing-calculator-estimate.html` | `aside`, `stacked` (both in one tray, 4px apart): the RAM and disk estimate (the kit's formula, ported line for line); the server renders the default estimate, `<qd-pricing-calculator>` (`js/pricing-calculator.js`) updates it and announces it politely |
| `sections/promo-banner.html` | `split` (text and a button beside a cover in a tray; the kit's placeholder outside production only, a production build fails without a visual), `slim` (the kicker's icon on a 40px tile, the title with its line under it in small text, the primary button, in a plate); split's media 7 to 4 from lg |
| `sections/newsletter.html` | One email field and a Subscribe button in the band, its one layout (a hairline grid reaching the rails, the line at the reading measure, the form centered in its cell from lg); not wired, or the site's HubSpot form with `hubspot` |
| `sections/contact.html` | The contact page: the H1 intro and option plates with icon tiles, 96px from the site form from lg (`components/site-form.html`), or the site's HubSpot form with `hubspot`; `titleAs: h2` where the form closes another page (Partners, Services, Integrations); `pattern: [space]` behind it (Subscribe) |
| `sections/resource-cards.html`, `lib/resource-cards-*.html` | Articles, courses, guides, videos as whole-card links with an arrow, each kind with its own icon: `grid`, `list`; `compact` (h2-row titles, 24px apart), an item's `chip` (a tinted pill with a dot, `lib/resource-cards-tag.html`) |
| `sections/filterable-index.html` | A directory: sticky checkbox facets, each group folded to a row with how many are on, search, live count, an optional sort (`sorts`: a menu by the count from lg, the sheet's first row below), grid or list toggle (`<qd-filterable-index>`, `js/filterable-index.js`); below lg the facets open in a bottom sheet from a button beside the count; everything shows without JS. A customer card shows its `logo` (customer logo id) at the results' optical size (ink counted, the kit's hand trims) in a 32px row, its title set like a paragraph, in color on light and the text color on dark; an item with an `image` is a demo card (screenshot, title link stretched over the card, `text`, `tag`, `github`). Search matches title, line, and tag |
| `sections/integrations-directory.html` | Category tab pills with counts (one scrolling line on phones), a search, and cards always grouped under their category's heading and count (no tag on the cards), each with its `logo` from the brand logos (`<qd-integrations-directory>`, `js/integrations-directory.js`); everything shows without JS |
| `sections/events-list.html`, `lib/events-list-event.html`, `lib/events-list-events.html` | Upcoming and past events in rows reaching the rails, the date on an indigo icon tile, a `video` or `map-pin` icon by the place, a cube on the group kicker. `from: events` reads a section's pages as events (front matter `start`, `end`, `type`, `title`, `description`, `place`, `link`), split into upcoming and past by the build date; `/events/` uses it |
| `sections/legal.html` | `policy`: laid out like a blog post: the H1 centered with no line under it, the kit's blocks (or the page's content) as Prose at 18px in a 600px column, the sticky Contents beside it from lg, the two centered 96px apart (`js/contents.js`; reuses `.prose` and `.contents` from `article.css`) |
| `sections/changelog.html` | `feed`, its one layout (the site's changelog in a centered 48rem column, nodes colored by product, version titles in mono beside a bare product tag: `entries` of several `products` by month, with a product and a year filter, `js/product-filter.js`; `/changelog/`, entries in `content/changelog/feed.md`) |
| `sections/roadmap.html` | What the teams build now and next: a product filter with counts, then `stages` in order (no header; plans after the first stage on dashed plates), each a grid of plans (product, area, title, line, link); `products` with tones, `emptyText` (`js/product-filter.js`; without JS every plan shows). `/roadmap/`, plans in `content/roadmap/plans.md` |
| `sections/team-grid.html`, `lib/team-grid-photo.html` | `grid` (cards with a square photo slot; a `photo` round at 78%, centered), `compact` (hairline grid, round 48px photo); initials, or a GitHub picture for logins in the kit's `authors.ts` |
| `sections/profile-grid.html` | `grid`: community profiles on plates, a badge for distinguished profiles, 3 or 4 columns (photo slot styles from `team-grid.css`); `photo`, `location`, `linkedin`, bio optional |
| `sections/partner-directory.html`, `lib/partner-directory-partner.html` | One layout: a row per category, its partners in hairline cells reaching the right rail (`web-grid-end`, `web-cells-end`); a partner's `logo` from the brand logos in place of its name in a 40px row (the name alone without one, beside the logo with `mark: true`) |
| `visuals/photo.html`, `visuals/logo-file.html`, `visuals/color-swatch.html`, `visuals/type-specimen.html` | About and Brand Resources: a raster photo at its own proportions, 34rem at most; a kit logo file on a 2:1 panel (`dark`, `light`, `pattern`), published unfingerprinted at `/brand-kit/brand-assets/logo/<file>` so download links match; a palette swatch; a Mona Sans specimen |
| `lib/prose.html`, `markdown/_prose.md` | Running text from content blocks (`h2`, `h3`, `p`, `list`, `note`, `quote`), the kit's Prose; the benchmark chart's `notes` |
| `sections/values.html` | `numbered` (hairline cells, a node and a mono number), `icons` (plates with icon tiles) |
| `sections/backers.html` | Investors in a hairline grid reaching the rails, funding links after it; an investor's `brand` logo, or its name as text |
| `sections/community-channels.html` | `cards`, `list` (hairline rows); a Lucide icon or a social mark on the tile |
| `sections/community-wall.html` | `masonry`: members' posts on plates in uneven columns, initials avatar, handle in mono |
| `sections/event-agenda.html` | The event's facts in a cell row, then `tracks` (numbered plates) or `schedule` (time, the speakers' avatars, photo or initials, overlapping when two; the talk, speakers, and track; the company's `logo`, a brand-logos id, at the row's right end, its name without one); a speaker is a string or `{ line, photo }` |
| `sections/sponsor-tiers.html` | `tiers`: a mono label over a hairline grid per tier, larger cells for higher tiers; a sponsor's `logo` (a brand-logos id) in one muted color, its name without one; the cells that complete a row hold a dashed "Your logo" slot linked to the header's action |

Every section also has a Markdown partial in
`qdrant-landing/layouts/partials/marketing/markdown/<name>.md`, rendered into
the page's `index.md` (`markdown-page/marketing.md`). A section's root
element puts its own class first (`class="feature-grid section web-seam"`):
analytics names sections after their first class.

Render hooks and shortcodes under `layouts/marketing/` apply by page type, not path, so they keep working
when the pages move to their real URLs. Content shortcodes keep their own assets (`assets/shortcodes/`);
`chart` and `island` load through `.HasShortcode` in `css.html` and `scripts.html`.

Material from the kit's `web.css` needs no partial: `web-plate`, `web-tray`,
`web-rule web-bleed`, `web-grid`, `web-cells`, `web-link`, `web-selected`.

## How to recreate a kit section

In `qdrant-landing/node_modules/qdrant-brand-kit/` (the pinned version):

1. Read `web/registry/<name>.ts`: variants, when to use it, rules, anatomy,
   props. Then `web/sections/<name>.tsx` and the `web/lib/` helpers it uses.
2. Check `web/guidelines.ts` for the rules that apply.
3. Write semantic HTML from the anatomy, then CSS from the class strings, read
   as a spec: `gap-6` is `gap: var(--qd-spacing-24)`, `text-muted-foreground`
   is `color: var(--muted-foreground)`, `rounded-xl` is
   `border-radius: var(--radius-xl)`, `lg:` is `@media (width >= 1024px)`.
   Keep the kit's `web-*` classes where the kit uses them.
4. Leave out what the kit marks exploring or proposal, and say so in the
   contract comment.
5. Compare your catalog entry with the Studio's version
   (`https://qdrant-brand-studio.netlify.app/web/docs/<name>`) in both themes at
   1440px and 390px, and fix the differences.

## The template contract

Every partial starts with a comment an agent can rely on:

```go-html-template
{{/*
  feature-grid: a heading block and a grid of features on plates.
  Kit: web/sections/feature-grid.tsx, https://qdrant-brand-studio.netlify.app/web/docs/feature-grid

  Params:
    page      Page    required
    header    map     required: { kicker?, title, description?, action? }
    items     slice   required, 2-12 maps of { icon (Lucide name), tone?, title, text?, link? }
    surface   string  optional: "default" (default) or "raised"

  Example:
    {{ partial "marketing/sections/feature-grid.html" (merge . (dict "page" $.Page)) }}
*/}}
{{ if not .header.title }}{{ errorf "feature-grid: header.title is required (page %s)" .page.File.Path }}{{ end }}
```

- Validate required parameters with `errorf` and name the page.
- Parameter names follow the kit's props. No `theme` parameter.
- Semantic HTML: `<section>` with an accessible name (`aria-labelledby` on
  its heading), headings in order with one `h1` per page, lists as `<ul>`,
  `<a>` to navigate, `<button>` to act.
- Classes: the block and its parts, `feature-grid`, `feature-grid__item`,
  named by purpose (`.cursor/rules/css-naming-by-purpose.mdc`). Variants and
  states as data or ARIA attributes: `data-layout="split"`,
  `data-surface="raised"`, `aria-selected="true"`.
- Icons through `marketing/icon.html`. Raster images only where
  `marketing-assets` allows them, through the section's own slot.
- The `visual` slot (product screens, diagrams) takes an image or a named
  partial from `layouts/partials/marketing/visuals/`. Its frame hugs it.
- Never invent copy. Placeholder copy exists only in the catalog.

## CSS

Follow `marketing-css`. In short: its own file, in `@layer components` or
`@layer sections`, tokens only, no theme selectors, container queries for
adapting to its slot.

## JS, only when HTML and CSS cannot do it

Try first: `<details>` (FAQ, accordion), `popover` (tooltips, menus),
`<dialog>`, `:has()`, scroll-snap, CSS animations (the blinking nodes are CSS
only).

When JS is needed (navbar menus, tabs, code language toggles, anchor-nav
scrolling, calculators):

- A light-DOM custom element with a `qd-` prefix (`<qd-tabs>`) that enhances
  markup the server already rendered. No Shadow DOM, so tokens and layers
  apply. The content must be readable before the script runs.
- One ES module per behavior, no globals, no dependencies without approval.
- Request it from the template, so it loads only where the component renders:
  `{{ partial "marketing/require-js.html" (dict "page" .page "name" "tabs") }}`.
  `scripts.html` emits one `<script type="module">` per requested name.
- State in ARIA and data attributes, not presentational classes.
- Keyboard and screen reader support is part of the behavior, not a later
  pass. See "Accessibility".
- Respect `prefers-reduced-motion`.

### Kit code imported unmodified

Some kit code is plain logic inside a thin React wrapper. It is imported from
the pinned kit as it is, so a kit bump brings its changes, instead of being
ported. What to check in them on a bump is in `marketing-kit-update`:

- `js/diagrams.js` imports the canvas diagrams
  (`web/visuals/diagrams/*.tsx`) and the vector planet, reads each one's scene
  out of its component (called with empty props), takes its `role="img"` and
  label when it has one, and runs it on `js/lib/scene.js`, which runs on the
  kit's framework-free `diagrams/runtime.ts` (the `@qdrant/diagrams` package,
  resolved through `js/shims/diagrams-*.js` in `scripts.html`).
- `js/drawings.js` imports the static SVG drawings (the Edge page's
  `web/visuals/diagrams/edge-*-card.tsx`): it calls the components and turns
  the `{ type, props }` tree the JSX shim returns into DOM (SVG namespace,
  React's camelCase attributes in their SVG spelling). The kit's Tailwind
  classes on the wrapper have no CSS here; `css/visuals/drawing.css` gives
  those boxes by structure, so check it when a kit bump changes `CardSvg`.
- `js/space.js` imports the Space pattern (`web/patterns/space.tsx`). Its scene
  reads the section around it, so `js/lib/scene.js` passes the canvas to
  `setup`, as the kit's `scene.tsx` does; keep `scene.js`'s hand-ported
  parts (labels, chips, the shader) in step with `scene.tsx` on a kit bump.
- `js/pixel-drift.js` imports `generativePattern`
  (`web/patterns/explorations/generative.tsx`). Only the look's settings are
  copied, from `explorations/index.ts`, because that file pulls in every
  exploration: keep them in step on a bump.
- `js/code.js` (`<qd-code>`) imports `tokenize` from `web/lib/code.tsx` and
  wraps the server-rendered plain text in the kit's `web-tok-*` classes. Hugo's
  Chroma can't tell class names, keyword arguments, and method calls apart.

This works because `scripts.html` shims `react`, `react/jsx-runtime`, and
`@qdrant/design-system/lib/utils` (`js/shims/`): hooks do nothing, and an
element is a plain `{ type, props }`, so calling a component returns data to
read. It also sets `JSX: automatic`, since `js.Build` ignores the kit's
tsconfig. Use this for logic only. Never render kit components this way, and
never import a kit file that brings in CSS or a long list of other modules.

**React** (a policy: no page uses it yet) is allowed only for the complicated
interactive pieces, such as charts, calculators, and filterable lists, and only
with the user's approval. Everything interactive today is a light-DOM custom
element.
It renders inside an island: the section partial outputs the static frame and
a fallback (a table or image), and a module mounts the React part into it when
it scrolls into view. Cards, grids, and everything around the island stay Hugo
partials. Pages without such an island ship no React.

Inside an island, build from the kit's own shadcn components rather than
recreating them, so the island gets the kit's exact look and Base UI's accessibility.
Tailwind is compiled for the island's sources only, into a stylesheet that
loads with the island, with Tailwind's reset (preflight) turned off so it does
not touch the rest of the page. The island uses the same `--qd-*` tokens as
the Hugo parts around it.

## Accessibility

The Studio's components get their accessibility from Base UI: ARIA roles and
states, keyboard handling, focus management. We do not use Base UI outside
islands, so **every component we recreate must reproduce that behavior with
our stack**: native HTML first, then a light-DOM custom element. Matching the
look is half of the job; a component that looks right but cannot be used with
a keyboard or a screen reader is not done.

The target is WCAG 2.2 AA.

### Where the behavior spec comes from

1. The WAI-ARIA Authoring Practices pattern for the component
   (`https://www.w3.org/WAI/ARIA/apg/patterns/`): roles, states, and the
   keyboard table.
2. Base UI's page for the component
   (`https://base-ui.com/react/components/<name>`): what the Studio's version
   does, including its keyboard and accessibility notes.
3. The Studio's rendered DOM: it is server-rendered, so `curl` the section
   page and read the `role`, `aria-*`, and `tabindex` attributes Base UI
   produced. That is the markup to aim for.

When native HTML gives the behavior, prefer it over reproducing the ARIA
pattern by hand.

### Component by component

| Studio component | Our implementation | What we must get right |
|---|---|---|
| Accordion, Collapsible | `<details>` and `<summary>` | A visible focus style on `summary`. Keep a heading inside the `summary` when the item is a FAQ question. `name` for exclusive groups is an enhancement only |
| Tabs, Feature tabs, a code panel's language switch | `<qd-tabs>` | `tablist`, `tab`, `tabpanel`; `aria-selected`, `aria-controls`, `aria-labelledby`; roving `tabindex`; Arrow keys move, Home and End jump; each shown panel is focusable (`tabindex="0"`, as Base UI's panel), so Tab reaches a panel with nothing focusable in it. Without JS, every panel shows with its own heading |
| Navigation menu (navbar) | Disclosure buttons with `aria-expanded`, panels as `popover` | The disclosure pattern, not `role="menu"`. `Escape` closes and returns focus to the button. Works on hover and on click and keyboard. Mobile menu as a `<dialog>` |
| Dialog, Sheet, Drawer | `<dialog>` with `showModal()` | An accessible name (`aria-labelledby`). The browser traps focus and closes on `Escape`; focus returns to the opener |
| Popover, Hover card | `popover` attribute | Opens on focus as well as hover. Nothing essential lives only in hover content |
| Tooltip | `popover` with `aria-describedby` on the trigger | Shows on hover and focus, `Escape` dismisses it, it stays while the pointer is over it (WCAG 1.4.13). Only on focusable elements, never essential information |
| Select | Native `<select>` | A visible `<label>`. A custom listbox only with approval |
| Toggle group (grid or list, a chart's option) | Radio inputs in a `<fieldset>` with a `<legend>`, styled as pills | Arrow keys come free with radios. If the toggle switches panels, it is tabs instead |
| Toggle, Switch | `<button aria-pressed>`; `<input type="checkbox" role="switch">` | The state is announced, not only colored |
| Checkbox, Radio group | Native inputs, styled with `accent-color` or around the real input | Never hide the input from assistive tech |
| Slider | `<input type="range">` | A label, and `aria-valuetext` when the value has a unit ("8 GB") |
| Input, Textarea, Field | Native fields | `<label for>`, help and errors linked with `aria-describedby`, `aria-invalid`, style errors with `:user-invalid` |
| Carousel | A scroll-snap list | Previous and next buttons with labels, `aria-roledescription="carousel"` on a labeled region, no autoplay |
| Search dialog (the site's qdrant-page-search widget) | `<qd-search-field>` around the widget | The widget has no dialog semantics; the script adds `role="dialog"`, a name, `aria-modal`, focus to its input, the page behind `inert`, Tab kept inside, and focus back on the field on close. Escape and "/" work |
| Copy button (install command, snippet) | `<button>` with a label | Announce "Copied" through a polite live region |
| Anchor nav | `<nav aria-label>` | `aria-current` on the active link. After the smooth scroll, move focus to the target. Jump when reduced motion is on |
| Toast | Usually not needed on marketing pages | If used, a polite live region; never the only place a message appears |

A component not in this table: find its Authoring Practices pattern before
writing the template.

### Rules for every component

- Everything interactive is reachable and usable with the keyboard alone, in
  a logical order, with a visible `:focus-visible` style.
- A focused element is never hidden under the sticky navbar
  (`scroll-padding-block-start` on the root, WCAG 2.4.11).
- Pointer targets are at least 24 by 24px (WCAG 2.5.8).
- State is never shown by color alone: the selected tab also has a fill, an
  error also has text.
- Accessible names come from visible text where possible; `aria-label` only
  when there is no visible text (icon-only buttons).
- Content reflows at 320px wide and at 400% zoom with nothing scrolling
  sideways (WCAG 1.4.10).
- Motion respects `prefers-reduced-motion`. The blinking nodes and moving
  patterns run longer than 5 seconds, which WCAG 2.2.2 covers. Reduced motion
  stops them. Ask the design team before adding anything that blinks faster or
  more prominently.
- JS only enhances: before the script loads, the content is still readable
  and links still work.

### How to check

1. Walk through the catalog entry with the keyboard only: Tab, Shift+Tab,
   Enter, Space, Escape, and the arrow keys the pattern defines.
2. Run axe (`@axe-core/playwright`) on the catalog entry, in both themes.
3. For interactive components, try VoiceOver (macOS) and confirm that the
   name, role, and state are announced, and that state changes are announced.
4. Check it at 320px wide and at 200% zoom.

## Temporary stand-ins

Sometimes a page needs something the kit doesn't have yet, or the kit has a
bug we can't wait for. Then:

1. Build the smallest stand-in from what exists: kit material (`web-plate`,
   tokens) and our components, never a new look. Put it where it's used, not
   in a new shared component.
2. Start its comment with `KIT-PENDING:`, then say what the kit lacks or gets
   wrong, the date, and what replaces it:
   `KIT-PENDING: the kit has no author card yet (2026-12-15); use the kit's when it adds one.`
   `marketing-kit-update` finds these with `grep -rn "KIT-PENDING"` and
   replaces them when the kit catches up.
3. Tell the user, so the design team can add it to the kit or fix the bug
   there. Never patch a kit file.

## Done means

The shared checks in `references/studio-kit.md`, and:

1. The catalog shows every variant, matching the Studio in both themes at
   1440px and 390px.
2. The accessibility checks in "How to check" pass: keyboard walkthrough,
   axe in both themes, a screen reader pass for interactive components, and
   320px and 200% zoom.
3. The Markdown variant reads well and has no HTML.
4. The contract comment matches the parameters the template reads.
