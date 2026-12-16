---
# The Partners page on the marketing-26 design, at /partners/. It follows the brand kit's web/pages/partners.tsx,
# with its copy word for word from the kit's web/content/partners.ts and conversion.ts (countries); partner logos are
# ids in the kit's web/content/brand-logos.ts. The application form is the old page's HubSpot form (7d654181-...).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Partners
description: "Work with Qdrant through cloud providers, AI consulting partners, and local resellers. Explore the partner ecosystem or apply to join it."
type: marketing-26/partners
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
