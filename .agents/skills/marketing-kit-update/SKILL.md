---
name: marketing-kit-update
description: How to update the qdrant.tech marketing design to a newer version of the brand kit (qdrant/qdrant-brand-kit) - move the pin, then bring every component, section, token, diagram, and hand-ported piece in step with the kit, porting new components and variants, without changing pages' content or adding pages unless asked. Use when the user asks to update, bump, or move the brand kit pin, to check the kit's main for new changes, to sync marketing with the kit or the Studio, or mentions a kit commit to port.
metadata:
  version: "0.1-draft"
  related:
    - marketing-component
    - marketing-css
    - marketing-assets
    - marketing-page
---

# Updating marketing to a newer brand kit

Draft. A kit update moves the pin and brings our components in step with the
kit. It does not touch pages unless the user asks.

## Scope

**In scope, by default:**

- The pin itself and the files it generates.
- Everything a page is built from: sections, components, `lib/` partials,
  visuals, patterns, the navbar and the footer, CSS, tokens,
  `kit-bridge.css`, fonts, icons, logos, the catalog, and the Markdown
  variants of sections.
- New sections, variants, and components the kit adds: port them as the
  `marketing-component` skill says, with a catalog entry.
- Variants the kit drops: remove them, unless a page uses them (see
  "Asking").

Pages may look different afterwards, because their sections changed. That is
expected and not a page change.

**Out of scope, unless the user asks:**

- A page's content: its folder in `content/` or in `content/page-sections/`,
  the copy, the order of its sections, and its front matter.
- New pages, even when the kit adds them, and drafts always.
- Copy changes in the kit's page content (`web/content/<page>.ts`,
  `web/pages/`). Report them, don't apply them.
- How the page picks its theme. Marketing pages are dark only, on purpose
  (`partials/marketing/theme-init.html`, decided 2026-12-16), until the team
  adds a theme switch and says so. Keep that even when the kit follows the
  system setting or adds a theme toggle; report a kit toggle instead of
  porting it. Theme tokens and light theme CSS stay in scope, so port those
  as usual.

The kit's shared data is component data, not page copy, so it is in scope:
`web/content/site.ts` (navbar and footer, ours in
`data/marketing/site.yaml`), `brand-logos.ts`, `customer-logos.ts`,
`authors.ts`, and `sections.ts` (the catalog's examples).

## Steps

### 1. See what changed

Read the current pin from
`qdrant-landing/themes/qdrant-2024/package.hugo.json` (`qdrant-brand-kit`,
`#<sha>`). Then compare it with the kit's `main`, or with the commit the user
names:

```bash
gh api repos/qdrant/qdrant-brand-kit/commits/main --jq .sha
gh api repos/qdrant/qdrant-brand-kit/compare/<pin>...<target> \
  --jq '{ahead_by, commits: [.commits[] | .commit.message | split("\n")[0]], files: [.files[] | "\(.status) \(.filename)"]}'
gh api repos/qdrant/qdrant-brand-kit/compare/<pin>...<target> --jq '.files[] | select(.filename == "<path>") | .patch'
```

`gh` needs the network. If it fails on a certificate check inside a
sandbox, run it outside.

Sort the changed files:

| Kit path | What it is | Here |
|---|---|---|
| `web/registry/*.ts` | Sections' variants, rules, anatomy, props | Sections; the catalog reads it at build time (`catalog/kit-registry.html`) |
| `web/sections/*.tsx`, `web/lib/*` | Sections and their helpers | `layouts/partials/marketing/sections/`, `lib/`, CSS in `css/sections/` |
| `design-system/components/ui/*` | Design system components (Button, Badge, Avatar, ...) | `components/` partials and `css/components/` |
| `design-system/styles/**`, `web/styles/web.css` | Tokens, roles, the web material | Imported unmodified by `main.css`; check `kit-bridge.css` |
| `web/visuals/diagrams/*.tsx`, `web/patterns/*` | Canvas diagrams and patterns | Imported unmodified by `js/diagrams.js`, `js/drawings.js`, `js/space.js`: register new ones, nothing else |
| `web/visuals/*` (other), `product/*` | Hand-ported visuals | See "Hand-ported pieces" |
| `web/content/site.ts`, `brand-logos.ts`, `customer-logos.ts`, `authors.ts`, `sections.ts` | Shared data | In scope |
| `web/content/<page>.ts`, `web/pages/*` | A page's copy and composition | Out of scope: report |
| `studio/lib/web-pages.ts` | The Studio's page list; "draft" in a label marks a draft | Read it to report new pages |
| `brand-assets/**`, fonts | Logos, social marks, fonts | `marketing-assets` |
| `diagrams/**` (`@qdrant/diagrams`) | The diagram runtime and kit | Used through `js/shims/diagrams-*.js`; check the shims still resolve |

If the only changes are out of scope, say so and ask whether to move the pin
anyway. Moving it is harmless but changes nothing on the site.

### 2. Move the pin

1. Set the new sha in `themes/qdrant-2024/package.hugo.json`. Use the full
   40-character sha, never a branch name.
2. In `qdrant-landing/`, run `hugo mod npm pack`. It writes the pin into
   `packages/hugoautogen/package.json` and `hugo_packagemeta.json`.
3. Run `npm install` (it fetches the kit from github.com; if the npm cache
   isn't writable, add `--cache "$TMPDIR/npm-cache"`). Check that
   `package-lock.json` resolves `node_modules/qdrant-brand-kit` to the new
   sha.

All four files change in every bump. Commit them together.

### 3. Port the changes

For each in-scope change, read the kit's diff, then the files around it, and
follow `marketing-component` and `marketing-css`. Recreate the kit's
look in our templates and CSS. Never copy its React or Tailwind.

- **Changed section or component:** update its partial, CSS, contract
  comment, Markdown variant, and catalog entry. Keep parameters
  backward-compatible when pages pass them. If a parameter has to change,
  that is a page change (see "Asking").
- **New section, variant, or component:** port it, with a Markdown variant
  and a catalog example under the kit's section and variant ids in
  `data/marketing/catalog.yaml`. Add it to the "What exists" table in
  `marketing-component`. Don't put it on a page.
- **Dropped variant:** remove it, its CSS, and its catalog example, unless a
  page uses it.
- **New canvas diagram or drawing:** import it in `js/diagrams.js` or
  `js/drawings.js` and add its name to the partial's list
  (`visuals/diagram.html`).
- **Tokens and roles:** they come in with the import. Update
  `kit-bridge.css` where it mirrors `design-system/styles/globals.css` or the
  Tailwind values the kit's CSS reads.
- **Fonts:** if the kit's fonts changed, run
  `automation/marketing/build-fonts.sh` and commit the subsets.

### Hand-ported pieces

These copy the kit by hand. Check them whenever their kit source is in the
diff:

| Ours | Kit source |
|---|---|
| `css/kit-bridge.css` | `design-system/styles/globals.css`, the Tailwind setup |
| `visuals/deployment-options.html` | `web/visuals/diagrams/deployment-options.tsx` |
| `visuals/web-ui.html`, `data/marketing/web-ui.yaml`, `js/web-ui.js` | `product/web-ui` |
| `visuals/console-app.html`, `data/marketing/console.yaml`, `js/console-app.js` | `product/console` |
| `js/lib/scene.js` | `web/visuals/scene.tsx` (labels, chips, the shader) |
| `js/pixel-drift.js` | Imports `web/patterns/explorations/pixel-drift.ts` unmodified; check the import still resolves |
| `sections/pricing-calculator.html`, `js/pricing-calculator.js` | The estimate formula |
| `lib/brand-logos.html`, `lib/brand-mark.html`, `lib/github-logins.html` | `brand-logos.ts`, `diagrams/kit/brand-data.ts`, `authors.ts` (read at build time; check the format still parses) |
| `data/marketing/site.yaml` | `web/content/site.ts` |
| `css/visuals/drawing.css` | `CardSvg` in the drawings |
| `js/page-space.js`, `css/page-space.css` | `web/lib/page.tsx`, `web/visuals/dust-stars.tsx`, `dust-cursor.tsx` (the stars and the cursor frame on every page) |
| `lib/status-link.html`, `js/status-link.js` | `web/lib/status-link.tsx` |
| `lib/social-icon.html` | `web/lib/social-icons.tsx` |
| `lib/customer-logo-ink.html` | `web/content/customer-logo-ink.ts` (read at build time; check the format still parses) |
| `components/arrow-buttons.html`, `js/card-slider.js` | `web/lib/card-slider.tsx` (`CarouselButtons`, the slider) |
| `visuals/photo.html` | `web/visuals/team-photo.tsx` (the crop) |

Comments that say "ported by hand", "keep it in step", or "on a kit bump"
mark more of them:
`grep -rn -i "by hand\|in step\|kit bump" themes/qdrant-2024/layouts/partials/marketing themes/qdrant-2024/assets/marketing`.

### Temporary stand-ins

Pieces that stand in for something the kit doesn't have yet, or work around a
kit bug, carry a `KIT-PENDING:` comment (`marketing-component`, "Temporary
stand-ins"). Find them with
`grep -rn "KIT-PENDING" qdrant-landing/themes/qdrant-2024 qdrant-landing/layouts`.
If the update brings the real thing or the fix, switch to the kit's version and
remove the stand-in. Report the ones that are still needed.

### 4. Check

The shared checks in `../marketing-component/references/studio-kit.md`,
for each changed section in the catalog, next to the Studio's
(`https://qdrant-brand-studio.netlify.app/web/docs/<name>`). Then:

- Open the pages that use the changed sections, found with
  `grep -rln "section: <name>" qdrant-landing/content/`, and check that nothing
  broke. The visual regression suite (`qdrant-landing/test/visual-regression/`,
  see its README) shows what moved, if you take its baseline before the bump.
- Check the Markdown output of one page per changed section.

### 5. Commit and report

One commit, titled like the earlier ones: "Update the brand kit pin to main
at `<sha7>` and port its `<area>` changes". The body lists what changed by
section or component. Then tell the user:

- What was ported, added, and removed.
- Which pages look different because of it.
- What was left out: page copy changes in the kit, new pages, and drafts,
  each with its kit file, so the user can ask for them (`marketing-page`
  adds pages and applies copy).
- Any stand-in that is now replaceable, or still isn't.

## Asking

Ask before going ahead when:

- A dropped or renamed variant or parameter is used by a page, since keeping
  the page working means changing its section file.
- The kit adds a page, or changes a page's copy, and the user hasn't asked for
  pages.
- A change contradicts a decision recorded here, in a comment or in the git
  history, such as copy the team changed on purpose that the kit doesn't have.
  `marketing-page`, "Comparing a page with the kit", shows how to tell.
- The new version needs a new npm dependency.
