---
# The paid landing page /lp/ai-retrieval/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("ai-retrieval"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Retrieval Augmented Generation on Qdrant Cloud | Qdrant'
description: Give your LLM the right context. Run retrieval augmented generation on Qdrant Cloud with filtered and hybrid search. Start free.
keywords: [retrieval augmented generation, rag framework, rag infrastructure, ai retrieval, chunking strategy for rag, rag pipeline architecture]
url: /lp/ai-retrieval/
type: marketing-26/lp-ai-retrieval
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
