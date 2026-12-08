---
# The Security page on the marketing-26 design, at /security/. It follows the brand kit's web/pages/security.tsx, with
# its copy word for word from the kit's web/content (security.ts; conversion.ts securityMatrix). The title,
# description, and keywords are the old page's.
#
# Its sections are the files in content/page-sections/security/ (`sectionsFrom`, since this folder holds the Bug
# Bounty page, /security/bug-bounty-program/), in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: 'Qdrant Security: Compliance, Isolation, and Encryption Across Every Deployment'
description: See what security you get on each Qdrant deployment model. SOC 2 Type 2 and HIPAA certifications with reports in the Trust Center, cluster isolation, encryption in transit and at rest, in-region data residency, and audit logging. Hybrid Cloud and Private Cloud add full data isolation for stricter residency and compliance requirements.
keywords: qdrant security, vector database security, SOC 2 Type 2, HIPAA compliance, data residency, cluster isolation, encryption at rest, audit logging
type: marketing-26/security
journeyTracking: true
outputs: [html, markdown]
sectionsFrom: /page-sections/security
cascade:
  # The Bug Bounty page: the same design and journey tracking as the old one had (marketing/js.html loaded
  # cjp-tracking for the whole security section).
  - type: marketing-26/security
    journeyTracking: true
---
