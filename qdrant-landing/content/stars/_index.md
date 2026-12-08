---
# The Qdrant Stars page on the marketing-26 design, at /stars/. It follows the brand kit's web/pages/stars.tsx, with its
# copy word for word from the kit's web/content/stars.ts (qdrant.tech's /stars/, read 2026-12-02): the hero and its
# figures, the 23 Stars with their photos (the site's, static/img/stars/), locations and LinkedIn links, the projects,
# the perks, the steps to join, and the closing call to action. The kit's hero portraits (its constellation, a
# proposal) are not on its page, so the hero has no visual.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Stars
type: marketing-26/stars
description: Qdrant Stars - Our Ambassador Program
outputs: [html, markdown]
cascade:
  - type: marketing-26/stars
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
