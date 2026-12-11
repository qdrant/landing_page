---
# The paid landing page /lp/benchmarks-comparison/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("benchmarks-comparison"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Vector Database Comparison: Benchmark Qdrant on Your Data | Qdrant'
description: Running a vector database comparison? Benchmark Qdrant on your own vectors and filters with the open source benchmark tool. Start free on Qdrant Cloud.
keywords: [vector database comparison, vector database benchmark, vector database performance comparison, vector db comparison, vector database benchmarks]
url: /lp/benchmarks-comparison/
type: marketing-26/lp-benchmarks-comparison
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
