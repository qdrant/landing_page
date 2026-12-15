---
name: marketing-26-assets
description: How icons, images, logos, and fonts work on the 2026 qdrant.tech marketing design (marketing-26) - Lucide icons inlined by one icon partial with line widths by size, icon tiles, the kit's SVG logos, social marks, and badges, the no-raster-images rule, and the self-hosted Mona Sans woff2 subsets. Use when adding an icon, logo, social mark, badge, illustration, product screen, or font to a marketing-26 page or component, choosing an icon name or tone, debugging a missing icon, or when the user mentions icons, Lucide, icon tiles, images, SVG, or fonts for the new design.
metadata:
  version: "0.3-draft"
  related:
    - marketing-26-kit-update
    - marketing-26-component
    - marketing-26-page
---

# Icons, images, and fonts on marketing-26

Written from scratch: never reuse the old icon files in `static/`, the old
`svg.html` partial, or old image paths. The kit's other rules are in
`../marketing-26-component/references/studio-kit.md`.

## Icons

**Lucide only** (the kit's rule: never draw an icon, never use another set).
When a design shows another icon, use the nearest Lucide one. Logos and brand
marks are not icons.

The icons come from the `lucide-static` npm package, pinned to the version the
kit uses (`themes/qdrant-2024/package.hugo.json`) and mounted at
`assets/lucide/` (`config.toml`). Names are kebab case, as in the file names
(`shield-check`). The kit writes them in PascalCase for lucide-react
(`ShieldCheck`); convert when you copy from the kit.

```go-html-template
{{ partial "marketing-26/icon.html" (dict "name" "arrow-right" "size" 16) }}
{{ partial "marketing-26/icon.html" (dict "name" "github" "size" 20 "label" "GitHub") }}
```

- The partial inlines the SVG with classes `lucide lucide-<name> icon`,
  `width` and `height` from `size`, and `stroke="currentColor"`.
- `size` is 12, 14, 16, 18, 20, 24, 32, 40, or 48; any other fails the build,
  and so does an unknown name.
- Line width follows the size (1px up to 18px, 1.5px to 32px, 2px from 40px):
  `web.css` makes every `svg.lucide` a size container and sets the stroke. An
  icon set in a line of text instead gets class `web-icon-text` and a `stroke`
  parameter, and scales with the text.
- Without `label` the icon is decorative (`aria-hidden`). With it, `role="img"`
  and `aria-label`. An icon-only button puts the label on the button.
- Color comes from `currentColor` on a parent.
- No sprite: repeated icons are absorbed by gzip.

### Icon tiles

A feature's icon sits on a tile tinted with a color family:

```go-html-template
{{ partial "marketing-26/components/icon-tile.html" (dict "icon" "shield-check" "tone" "teal" "size" "md") }}
{{ partial "marketing-26/components/icon-tile.html" (dict "icon" .icon "index" $i "size" "lg") }}
```

`tone` is `indigo` (default), `teal`, `blue`, `purple`, `green`, `orange`, or
`pink`, never amaranth or cyan. `error`, red, is only for what's
wrong or against (an X), never a family to cycle through. `index` cycles
through the families in the kit's order, for a set of features of equal weight.
`size` is `xs` (24px, beside a list item), `sm`, `md` (default), or `lg`.

## Images

**Graphics are SVG, HTML, or canvas** (the kit's rule, decided 2026-11-26):

- Logos, social marks, and badges come from the kit as SVG, never redrawn or
  recolored. They are mounted under `assets/brand-kit/`.
- Product screens are rebuilt in HTML from our components, inside
  `data-context="product"`. Illustrations become diagrams. Both go in a
  section's `visual` slot, in a frame that hugs them.

**Raster images (JPG, PNG, WebP) only for:**

- People's photos: the profile grid, team grid, community wall, event
  speakers, and blog post author cards. A person's photo always goes through
  the slot its section offers, which shows the initials if it fails.
- Team photos on About (`visuals/photo.html`).
- Blog post thumbnails, and authors' GitHub avatars (`components/authors.html`).

They are plain files, in `qdrant-landing/static/` (`authors/`) or the theme's
`static/img/` (`about-us/`, `stars/`), given with their width and height so the page
doesn't shift. There is no image-processing partial; ask before adding one, or
before using a raster image anywhere else.

| Need | Partial |
|---|---|
| The Qdrant logo, following the theme | `marketing-26/components/logo.html` (`height`) |
| A one-color SVG in the text color (social marks, certification badges) | `marketing-26/components/mono-image.html` (`src` under `assets/`, `label`, `width`, `height`) |
| A customer's logo | `marketing-26/components/customer-logo.html` (an id in the kit's `web/assets/logos/customers`) |
| A partner's, an integration's, or an investor's logo | `marketing-26/components/brand-logo.html` (`id` from the kit's `web/content/brand-logos.ts`, such as `partners/aws`, `integrations/n8n`, `investors/avp`; `area`, `max`). Renders nothing for an id the kit lacks, so show the name. Sections take it as `logo` or `brand` |

## Fonts

- Mona Sans (weight and optical size; "Mona Sans Display" is the same file at
  optical size 72) and Mona Sans Mono, under the SIL Open Font License.
- woff2 subsets of the kit's fonts in `assets/marketing-26/fonts/`, made by
  `automation/marketing-26/build-fonts.sh` and committed. Run it again when
  the kit's fonts change (`marketing-26-kit-update`).
- Declared in `partials/marketing-26/fonts.html` with fingerprinted URLs and a
  preload, after the stylesheet. The kit's own `@font-face` rules are made inert
  in `css.html` (its TTFs are not shipped); our rules repeat their descriptors
  so they replace them. Keep both in step.
- ss05 and ss06 are switched on by the kit's `typography.css`. No other
  families.

The cloud providers' logos for product screens (AWS, Google Cloud, Azure) are in the kit's `product/assets/logos`,
mounted at `assets/brand-kit/product/assets/logos/`.

## Check

The shared checks in `../marketing-26-component/references/studio-kit.md`.
For an icon, also both themes, since it takes the text color.
