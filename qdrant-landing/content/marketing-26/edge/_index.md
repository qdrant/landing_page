---
# The Qdrant Edge page on the marketing-26 design, previewed at /marketing-26/edge/ (outside production) until all
# marketing-26 pages move to their real URLs together; /edge/ keeps the old design until then. It follows the brand
# kit's web/pages/edge.tsx, with its copy word for word from the kit's web/content/edge.ts; Lucide icon names in
# kebab case. The demos' covers and the sync cards' drawings are the kit's (web/visuals/edge.tsx), drawn by
# <qd-diagram> and <qd-drawing>.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Edge | Embedded and Edge AI Systems
description: Run vector search on-device with Qdrant Edge, an embedded vector search engine that runs inside your application process. Search offline, with no server to deploy and no network round trip.
type: marketing-26/edge
outputs: [html, markdown]
noindex: true
sitemapExclude: true
sitemap: { disable: true }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
