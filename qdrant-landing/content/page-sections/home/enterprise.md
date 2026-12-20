---
section: bento
weight: 50
# Tighter tiles (the kit's compact bento): the Security tile with its sign-in providers on top and the indigo glow
# from its top edge, and four tiles, each with its visual, text, and link.
compact: true
header:
  title: Meet Enterprise Security and High Availability Standards
  description: Control access, connect privately, upgrade with zero downtime, and restore from backups.
  action: { label: Talk to Our Team, href: /contact-us/ }
list:
  title: Security
  items:
    - Granular RBAC
    - Audit Logging
    - Vector-Scoped API Keys
    - "Private Networking With PrivateLink: AWS, GCP, Azure"
  link: { label: Review Security, href: /security/ }
  visual: { name: sso-providers }
  visualFirst: true
  pattern: glow-top
tiles:
  - title: Multitenancy
    text: Partition tenants by payload in one collection
    link: { label: Isolate Tenants, href: /documentation/manage-data/multitenancy/ }
    visual: { name: tenant-keys }
  - title: Compliance
    text: SOC 2 Type II, HIPAA, and GDPR DPA
    link: { label: See Certifications, href: "/security/#compliance" }
    visual: { name: compliance-seals }
  - title: Observability
    text: Prometheus, Grafana, and Datadog
    link: { label: Monitor Clusters, href: /observability/ }
    visual: { name: monitoring-graph }
  - title: Resilience
    text: Rolling upgrades, backups, and restore
    link: { label: Plan for Uptime, href: /resilience/ }
    visual: { name: zone-globe-polygon }
---
