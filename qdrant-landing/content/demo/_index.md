---
# The Demo page on the marketing-26 design, at /demo/. It follows the brand kit's web/pages/demo.tsx, with its copy
# word for word from the kit's web/content/demo.ts (read from qdrant.tech's /demo/): the title and line, the six demos
# in the filterable index with the site's one filter (the category), and "Get started for free". The screenshots are
# the site's own (static/img/demos/), the files the kit loads from qdrant.tech. The old page's data in items/ is no
# longer read.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Demos
description: Experience firsthand how Qdrant powers intelligent search, anomaly detection, and personalized recommendations, showcasing the full capabilities of vector search to revolutionize data exploration and insights.
type: marketing-26/demo
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
