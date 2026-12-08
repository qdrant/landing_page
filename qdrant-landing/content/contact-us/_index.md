---
# The Contact Us page on the marketing-26 design, at /contact-us/. It follows the brand kit's web/pages/contact.tsx,
# with its copy word for word from the kit's web/content (conversion.ts contact; sections.ts customers.home). The
# page shows the site's HubSpot form (the old page's). The title, description, and aliases are the old page's.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Contact Qdrant
description: Let us know how we can help by filling out the form. We will respond within 48 business hours.
type: marketing-26/contact-us
outputs: [html, markdown]
aliases:
  - /contact-sales/
  - /contact-hybrid-cloud/
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
