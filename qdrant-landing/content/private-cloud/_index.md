---
# The Qdrant Private Cloud page on the marketing-26 design, at /private-cloud/. It follows the brand kit's web/pages/private-cloud.tsx, with its copy word for word from the kit's
# web/content/private-cloud.ts (its v3, PMM 2026-12-09), sections.ts (deployChooser), and its diagrams from
# web/visuals/private-cloud.tsx and web/visuals/diagrams/styled/private-ops.tsx. The kit's review switches (the chooser
# block on or off, and the What You Operate drawing) are left out: the page shows what the kit's page opens on.

# The title was a placeholder ("private-cloud"); its description was a placeholder ("private-cloud"), so this one is the hero's.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Private Cloud
description: Deploy and manage Qdrant clusters on premises or in your own cloud account through the Kubernetes API, air-gapped inside your network.
type: marketing-26/private-cloud
# Qdrant's parts in the diagrams in indigo, its brandmark amaranth (the kit, design lead, 2026-12-15).
diagramAccent: indigo
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
