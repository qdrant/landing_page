---
# The Integrations page on the marketing-26 design, at /integrations/. It follows the brand kit's
# web/pages/integrations.tsx, with its copy word for word from the kit's web/content/listings.ts (integrationsHeader,
# integrationDirectory: all 81 integrations, read from qdrant.tech) and integrations.ts (integrationsRequest); logos are
# ids in the kit's web/content/brand-logos.ts. The old page built its directory from the documentation's five
# ecosystem sections; this list is the kit's, so a new integration page needs adding here as well. The request form
# is the old page's HubSpot form (2dac74a7-...).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Integrations
description: Embeddings, frameworks, data pipelines, platforms, and observability tools that work with Qdrant.
type: marketing-26/integrations
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
