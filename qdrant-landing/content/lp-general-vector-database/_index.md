---
# The paid landing page /lp/general-vector-database/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("general-vector-database"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Looking for a Free Vector Database? Start Free on Qdrant Cloud | Qdrant'
description: Looking for a free vector database? Store, filter, and search your embeddings on a free Qdrant Cloud cluster with 1 GB RAM.
keywords: [free vector database, vector database, vector embedding database, managed vector database, db vector, vectordb, vector database use cases]
url: /lp/general-vector-database/
type: marketing-26/lp-general-vector-database
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
