---
# The Qdrant Private Cloud page on the marketing-26 design, at /private-cloud/. It follows the brand kit's web/pages/private-cloud.tsx, with its copy word for word from the kit's
# web/content/private-cloud.ts and its diagrams from web/visuals/private-cloud.tsx. The logo grid ends in the Home
# page's "See more customers" cell, so its rows are full.

# The title is the old page's; its description was a placeholder ("private-cloud"), so this one is the hero's.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: private-cloud
description: Effortlessly deploy and manage your enterprise-ready vector search fully on-premise, enhancing security for AI-driven applications.
type: marketing-26/private-cloud
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
