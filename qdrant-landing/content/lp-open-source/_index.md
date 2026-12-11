---
# The paid landing page /lp/open-source/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("open-source"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: Choosing an Open Source Vector Database? Start Free on Qdrant Cloud
description: Choosing an open source vector database? Qdrant is an open source vector search engine under Apache 2.0. Start free on Qdrant Cloud, or self-host it.
keywords: [open source vector database, vector database, open source vector search, open source vector search engine]
url: /lp/open-source/
type: marketing-26/lp-open-source
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
