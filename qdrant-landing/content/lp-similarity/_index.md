---
# The paid landing page /lp/similarity/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("similarity"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Similarity Search Engine on Qdrant Cloud | Qdrant'
description: 'Build a similarity search engine on Qdrant Cloud: approximate nearest neighbor search with filters, in cosine, dot, or Euclidean distance. Start free.'
keywords: [similarity search engine, similarity search, approximate nearest neighbor, vector similarity search, cosine similarity search, vector similarity search engine]
url: /lp/similarity/
type: marketing-26/lp-similarity
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
