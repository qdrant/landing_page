---
# The About page on the marketing-26 design, at /about-us/. It follows the brand kit's web/pages/about.tsx, with its
# copy word for word from the kit's web/content/about.ts. The team and leadership photos are the site's own
# (static/img/about-us/, static/img/leadership/, static/img/carousel/), the files the kit loads from qdrant.tech. As in
# the kit, the site's photo strip sits between the figures and the leadership (design lead, 2026-12-09), and its fifth
# figure (Built in Rust) isn't shown.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: About Us
description: "Qdrant began in 2021, when André Zayarni and Andrey Vasnetsov set out to build a production-ready vector search engine. Meet the team behind it."
type: marketing-26/about-us
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
