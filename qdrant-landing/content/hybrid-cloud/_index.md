---
# The Qdrant Hybrid Cloud page on the marketing-26 design, at /hybrid-cloud/. It follows the brand kit's web/pages/hybrid-cloud.tsx, with its copy word for word from the kit's
# web/content/hybrid-cloud.ts, sections.ts (hybridSteps), and conversion.ts (hybridFaq); Lucide icon names in kebab
# case.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: 'Qdrant Hybrid Cloud: Flexible Deployment, Data Privacy, and Cost Efficiency'
description: Qdrant's new Hybrid Cloud was created for seamless deployment and management of vector search. Ensure privacy, data sovereignty, and cost efficiency for AI-driven applications. Learn more and get started today.
keywords: [hybrid cloud vector database, hybrid cloud vector search, hybrid cloud management, kubernetes integration, hybrid cloud deployment]
type: marketing-26/hybrid-cloud
# Qdrant's parts in the diagrams in indigo, its brandmark amaranth (the kit, design lead, 2026-12-15).
diagramAccent: indigo
journeyTracking: true
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
