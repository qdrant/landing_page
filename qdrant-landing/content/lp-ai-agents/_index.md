---
# The paid landing page /lp/ai-agents/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("ai-agents"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'AI Agent Memory and Retrieval | Qdrant'
description: Give every AI agent fast, filtered long-term memory. Start free on Qdrant Cloud, or run it in your own VPC.
keywords: [ai agent, intelligent agent, autonomous ai systems, build ai agent, multi agent systems ai, AI Agent Framework, long term memory for ai agents, retrieval agent, Agentic RAG, AI Agent Memory]
url: /lp/ai-agents/
type: marketing-26/lp-ai-agents
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
