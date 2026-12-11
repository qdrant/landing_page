---
# The paid landing page /lp/indexing/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("indexing"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Vector Indexing on Qdrant Cloud | Qdrant'
description: 'Get filter-aware vector indexing on Qdrant Cloud: an HNSW index you can tune, payload indexes on your metadata, and quantization. Start free.'
keywords: [vector indexing, hnsw index, llm infrastructure, ivf index, llm context management, llm application architecture]
url: /lp/indexing/
type: marketing-26/lp-indexing
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
