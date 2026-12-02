---
# The Qdrant Serverless page on the marketing-26 design, previewed at /marketing-26/serverless/ (outside production)
# until all marketing-26 pages move to their real URLs together; /serverless/ keeps the old design until then. It
# follows the brand kit's web/pages/serverless.tsx, with its copy word for word from the kit's
# web/content/serverless.ts, platform.ts (serverlessFit), and conversion.ts (serverless). The waitlist is the site's
# HubSpot form's fields in the kit's look, not wired (as the kit's): the live page's form
# (content/serverless/contact-form.md) is connected when the page moves to its real URL.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Serverless
description: Run vector search on Qdrant Cloud without clusters or capacity planning. Create a collection, load vectors, and search with usage-based pricing and the same Qdrant API. Join the waitlist.
type: marketing-26/serverless
outputs: [html, markdown]
noindex: true
sitemapExclude: true
sitemap: { disable: true }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
