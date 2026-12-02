---
# The Qdrant Hybrid Cloud page on the marketing-26 design, previewed at /marketing-26/hybrid-cloud/ (outside
# production) until all marketing-26 pages move to their real URLs together; /hybrid-cloud/ keeps the old design
# until then. It follows the brand kit's web/pages/hybrid-cloud.tsx, with its copy word for word from the kit's
# web/content/hybrid-cloud.ts, sections.ts (hybridSteps), and conversion.ts (hybridFaq); Lucide icon names in kebab
# case.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: 'Qdrant Hybrid Cloud: Flexible Deployment, Data Privacy, and Cost Efficiency'
description: Qdrant's new Hybrid Cloud was created for seamless deployment and management of vector search. Ensure privacy, data sovereignty, and cost efficiency for AI-driven applications. Learn more and get started today.
type: marketing-26/hybrid-cloud
outputs: [html, markdown]
noindex: true
sitemapExclude: true
sitemap: { disable: true }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
