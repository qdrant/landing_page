---
# The Community page on the marketing-26 design, at /community/. It follows the brand kit's web/pages/community.tsx,
# with its copy word for word from the kit's web/content/community.ts (qdrant.tech's /community/, read 2026-12-02). The
# newsletter is the site's HubSpot form; the members' photos are the site's (static/img/customers/). The kit's hero
# takes a visual of its own once one is approved, so it has none yet.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Community
type: marketing-26/community
description: Apply to be a Qdrant Star, access the Community, watch Vector Space Talks, subscribe to product updates, and more.
outputs: [html, markdown]
cascade:
  - type: marketing-26/community
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
