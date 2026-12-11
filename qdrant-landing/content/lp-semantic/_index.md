---
# The paid landing page /lp/semantic/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("semantic"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Semantic Search Tools on Qdrant Cloud | Qdrant'
description: 'Build semantic search tools on Qdrant Cloud: send raw text, let Qdrant embed it, and search by meaning. Start free.'
keywords: [semantic search tools, semantic search, semantic search engine, semantic code search, semantic search api]
url: /lp/semantic/
type: marketing-26/lp-semantic
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
