---
# The Qdrant Vector Search Engine page on the marketing-26 design, at /qdrant-vector-database/.
# It follows the brand kit's web/pages/engine.tsx (the Studio's "Vector Search Engine"
# page), with its copy word for word from the kit's web/content/engine.ts and its diagrams from
# web/visuals/engine.tsx (the benchmark row reuses the Home page's).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant High-Performance Vector Search Engine
description: Experience unmatched performance and efficiency with the most advanced vector search. Learn how Qdrant can enhance your data management workflows today.
type: marketing-26/qdrant-vector-database
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
