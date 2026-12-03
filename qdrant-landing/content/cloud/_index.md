---
# The Qdrant Managed Cloud page on the marketing-26 design, at /cloud/. It follows
# the brand kit's web/pages/cloud.tsx (the Studio's "Managed Cloud" page), with its copy word for word from the kit's
# web/content/cloud.ts, conversion.ts (cloudCustomers, cloudFaq), and platform.ts (cloudCapabilityTabs); Lucide icon
# names in kebab case.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: 'Qdrant Cloud: Scalable Managed Cloud Services'
description: Discover Qdrant Cloud, the cutting-edge managed cloud for scalable, high-performance AI applications. Manage and deploy your vector data with ease today.
type: marketing-26/cloud
journeyTracking: true
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
