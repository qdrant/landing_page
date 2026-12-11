---
# The paid landing page /lp/generative/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("generative"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Generative Search on Qdrant Cloud | Qdrant'
description: Give your generative search the right results to answer from. Qdrant finds passages by meaning, keywords, and filters in one query. Start free.
keywords: [generative search, generative search engine]
url: /lp/generative/
type: marketing-26/lp-generative
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
