---
# The paid landing page /lp/full-text-search/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("full-text-search"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Full-text Search on Qdrant Cloud | Qdrant'
description: Full-text search on Qdrant Cloud. Start free on Qdrant Cloud.
keywords: [full-text search, bm25, hybrid search, code search, keyword search, semantic search]
url: /lp/full-text-search/
type: marketing-26/lp-full-text-search
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
