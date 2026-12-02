---
# The Resilience page on the marketing-26 design, previewed at /marketing-26/resilience/ (outside production) until
# all marketing-26 pages move to their real URLs together. /resilience/ keeps the old design until then.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: 'Qdrant Cloud Resilience: Replication, Failover, and Multi-AZ'
description: Replication, automatic failover, rolling upgrades, and backups on Qdrant Cloud. Add Multi-AZ on Premium for zone-level resilience and an uptime SLA of up to 99.95%.
keywords: [qdrant resilience, vector database high availability, replication, automatic failover, multi-AZ, uptime SLA, rolling upgrades, backups]
# A Customer Journey Page: Segment click, scroll, and section-view tracking, as before the redesign.
journeyTracking: true

# The brand kit's Resilience page (qdrant-brand-kit web/pages/resilience.tsx), with its copy word for word
# (web/content/resilience.ts). Where the kit has no link target ("#") or no answer, the live page's are used.
type: marketing-26/resilience
outputs: [html, markdown]
noindex: true
sitemapExclude: true
sitemap: { disable: true }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
