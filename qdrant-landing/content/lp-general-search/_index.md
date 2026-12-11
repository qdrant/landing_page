---
# The paid landing page /lp/general-search/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("general-search"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: Choosing a Search Database? Try Hybrid Search on Qdrant
description: Choosing a search database? Run keyword and vector search with filters in one Qdrant query. Start free on Qdrant Cloud.
keywords: [search database, search api, hybrid search, search results api, vector search, vector search engine]
url: /lp/general-search/
type: marketing-26/lp-general-search
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
