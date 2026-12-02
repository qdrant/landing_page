---
# The Home page on the marketing-26 design, previewed at /marketing-26/home/ (outside production). It follows the
# brand kit's web/pages/home.tsx, with its copy word for word from the kit's web/content (site.ts, sections.ts,
# conversion.ts, home.ts). When it replaces qdrant.tech's home page, its _index.md becomes content/_index.md, and
# its section files need a folder of their own (at the site's root they would be pages).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant - Vector Database & Vector Search Engine
description: Qdrant is an Open-Source Vector Search Engine written in Rust. It provides fast and scalable vector similarity search service with convenient API.
type: marketing-26/home
outputs: [html, markdown]
noindex: true
sitemapExclude: true
sitemap: { disable: true }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
