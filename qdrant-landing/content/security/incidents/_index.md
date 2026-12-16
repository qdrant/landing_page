---
title: Security Incidents
description: Security advisories for Qdrant products and Qdrant Cloud, with the status of each investigation, what we know, and what you should do.
keywords: qdrant security incident, qdrant security advisory, qdrant cloud incident
# The index on the marketing-26 design (the brand kit's web/pages/security-incidents.tsx, copy from
# web/content/security-incidents.ts): the page header, split, then every advisory as a row of the resource list. Its
# sections are the files in content/page-sections/security-incidents/ (`sectionsFrom`, since this folder holds the
# advisories), in the order of their weights. A page people come to for a task, so no pattern and no closing call to
# action. The body under the front matter is the old index's intro, kept as the header's description.
# Each advisory follows the kit's advisory page (web/pages/security-incident.tsx, 2026-12-15) through the cascade:
# the article section with `from: advisory`, no hero image, the way back to this index above its status chip and
# title, Detected and Last updated under it, then its Update History as a callout before the text. The section reads
# the advisory's own front matter (status, detected, updated, updates), which stays as it is.
type: marketing-26/security-incidents
sectionsFrom: /page-sections/security-incidents
# Kept out of search engines and AI crawlers: sitemapExclude adds a robots
# noindex tag and leaves these pages out of the sitemap and llms.txt, HTML is the
# only output, netlify.toml sends X-Robots-Tag, and netlify/edge-functions/agents.ts
# answers crawlers and AI agents with a 403.
sitemapExclude: true
outputs: [html]
build:
  render: always
  list: always
  publishResources: true
cascade:
  - sitemapExclude: true
    outputs: [html]
  - target: { kind: page }
    type: marketing-26/security-incidents
    params:
      sections:
        - section: article
          from: advisory
          back: { label: All security advisories, href: /security/incidents/ }
  # list: local keeps the advisories out of site-wide lists such as the RSS feed;
  # only the incidents index lists them.
  - build:
      render: always
      list: local
      publishResources: true
---

We publish an advisory here for every security incident that affects Qdrant Cloud or other Qdrant products. Each advisory says who is affected, what we've done, and what you should do, and we update it as our investigation goes on. When a change requires action from you, we also email you directly.

To report a vulnerability, see our [Bug Bounty Program](/security/bug-bounty-program/). For questions about an advisory, contact [Qdrant Support](/documentation/support/).
