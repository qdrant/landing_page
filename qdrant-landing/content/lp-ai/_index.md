---
# The paid landing page /lp/ai/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("ai"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Fast Filtered Retrieval for AI Workflow Orchestration | Qdrant'
description: Add fast, filtered retrieval to your AI workflow orchestration. Qdrant is an open-source AI search engine for RAG, agents, and AI apps. Start free.
keywords: [ai workflow orchestration, ai search engine open source, build ai application, ai system design, ai application architecture, ml infrastructure, cloud deployment, ai data layer, ai data pipeline]
url: /lp/ai/
type: marketing-26/lp-ai
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
