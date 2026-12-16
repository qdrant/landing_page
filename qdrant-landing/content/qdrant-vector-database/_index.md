---
# The Qdrant Vector Search Engine page on the marketing-26 design, at /qdrant-vector-database/.
# It follows the brand kit's web/pages/vector-search-relaunch.tsx, the blended version the Studio's
# "Vector Search Engine" page shows, with its copy word for word from the kit's
# web/content/vector-search-relaunch.ts. Its stages are the kit's canvas diagrams (search-stage, deploy-stage); the
# workload radial and the research figures are ported by hand from web/visuals/home-relaunch.tsx.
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
