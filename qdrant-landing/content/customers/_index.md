---
# The Customers page on the marketing design, at /customers/. It follows the brand kit's web/pages/customers.tsx,
# with its copy word for word from the kit's web/content/customers.ts; logos are ids in the kit's customer logo library
# (web/content/customer-logos.ts). The case studies are in directory.md, which replaces the old page's
# customers/clients/_index.md.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

title: Customers
description: "See how engineering teams build search, recommendations, and AI agents on Qdrant. Browse customer case studies by industry and use case."
type: marketing/customers
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
