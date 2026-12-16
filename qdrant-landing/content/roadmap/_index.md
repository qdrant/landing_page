---
# The Roadmap on the marketing design, at /roadmap/. It follows the brand kit's web/pages/roadmap.tsx, with its copy
# word for word from the kit's web/content/roadmap.ts (the header, the products, the stages and their plans, the empty
# state, the closing call to action), which read the old page (qdrant.tech's /roadmap/, 2026-12-02). Plans change in
# plans.md.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

title: Roadmap
type: marketing/roadmap
short_description: "What the Qdrant and Qdrant Cloud teams are building now and plan to build next."
description: "The Qdrant roadmap: what the Qdrant teams are building now and what they plan to build next."
keywords: qdrant roadmap, vector search roadmap, qdrant cloud roadmap, upcoming qdrant features
outputs: [html, markdown]
cascade:
  - type: marketing/roadmap
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
