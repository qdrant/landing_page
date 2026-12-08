---
# Support & Reliability (conversion.ts supportPlans).
section: comparison-table
weight: 40
layout: plans
header:
  kicker: Enterprise Support
  title: Support & Reliability
  action: { label: Talk to Our Team, href: "/contact-us/" }
columns: [{ label: Community }, { label: Standard }, { label: Premium }, { label: Enterprise }]
groups:
  - { title: Pricing, rows: [{ label: Price, values: [Free, Included with Paid Tier, On Request, On Request] }] }
  - title: Availability & Uptime
    rows:
      - { label: Helpdesk Hours, values: [Discord Only, "10h/day (Business Hours)", "24/7, 365", "24/7, 365"] }
      - { label: Uptime SLA, values: [false, "99.5%", "99.9% (99.95% Multi-AZ)", Custom] }
  - title: Response SLA
    rows: [{ label: Severity 1 (Full service outage), values: [false, "4h (Business Hours)", "1h (24/7)", Custom] }]
  - title: Support Channels
    rows:
      - { label: Email / Ticket Portal, values: [false, true, true, true] }
      - { label: Private Slack / Discord / Teams, values: [false, false, true, true] }
  - title: Advisory Services
    rows:
      - { label: Migration Support, values: [false, true, true, true] }
      - { label: Architecture Reviews, values: [false, false, true, true] }
      - { label: Performance Consulting, values: [false, false, true, true] }
  - { title: Add-Ons, rows: [{ label: Forward Deployed Engineer, values: [false, false, Optional, Optional] }] }
  - title: Infrastructure/Security
    rows:
      - { label: SSO, values: [false, false, true, true] }
      - { label: VPC Private Links, values: [false, false, true, true] }
      - { label: Multi-AZ Deployment, values: [false, false, true, true] }
      - { label: Encryption with Shared Keys, values: [false, false, true, true] }
---
