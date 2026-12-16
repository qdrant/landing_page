---
# The Brand Resources page on the marketing-26 design, at /brand-resources/. It follows the brand kit's
# web/pages/brand-resources.tsx, with its copy word for word from the kit's web/content/brand-resources.ts: the kit's
# logos and brandmark with their SVG downloads (the kit's brand-assets/logo, mounted at assets/brand-kit/brand-assets/logo/
# and published at /brand-kit/brand-assets/logo/ by the logo previews), the colors, Mona Sans, and the trademark text.
# The kit keeps SVG only: "Download PNG" draws the SVG at 8x in the browser (components/png-download.html, the kit's
# web/lib/png-download.tsx, 2026-12-15).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Brand Resources
description: The Qdrant logo, colors, and typeface, with the rules for using them.
type: marketing-26/brand-resources
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
