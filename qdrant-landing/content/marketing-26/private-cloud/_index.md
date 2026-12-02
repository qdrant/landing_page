---
# The Qdrant Private Cloud page on the marketing-26 design, previewed at /marketing-26/private-cloud/ (outside
# production) until all marketing-26 pages move to their real URLs together; /private-cloud/ keeps the old design
# until then. It follows the brand kit's web/pages/private-cloud.tsx, with its copy word for word from the kit's
# web/content/private-cloud.ts and its diagrams from web/visuals/private-cloud.tsx. The logo grid ends in the Home
# page's "See more customers" cell, so its rows are full.

# The live page's own title and description are placeholders ("private-cloud"), so these are the hero's.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Private Cloud. Run Qdrant On-Premise.
description: Effortlessly deploy and manage your enterprise-ready vector search fully on-premise, enhancing security for AI-driven applications.
type: marketing-26/private-cloud
outputs: [html, markdown]
noindex: true
sitemapExclude: true
sitemap: { disable: true }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
