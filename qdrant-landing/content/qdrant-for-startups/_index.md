---
# The Startup Program page on the marketing design, at /qdrant-for-startups/. It follows the brand kit's
# web/pages/startups.tsx, with its copy word for word from the kit's web/content/startups.ts and conversion.ts
# (startups, countries). The application form is the old page's HubSpot form (59eb058b-...).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant for Startups
description: Supporting early-stage startups with discounts on Qdrant Cloud, technical guidance, and access to key AI tools from LlamaIndex, Hugging Face, and Airbyte.
type: marketing/qdrant-for-startups
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
aliases:
  - /startups/
---
