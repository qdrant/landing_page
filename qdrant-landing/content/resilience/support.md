---
section: feature-grid
weight: 60
columns: 2
items:
  - id: support
    tag: Tier-dependent
    icon: phone
    tone: blue
    title: Engineering Support
    points:
      - label: Mechanics
        text: Premium support covers production incidents 24/7, with severity-based response-time SLAs. Standard covers business hours.
      - label: Guarantees
        text: Faster response times and around-the-clock coverage on Premium, with SLAs defined per severity level in the Qdrant Cloud SLA.
    link: { label: See Support SLAs, href: "https://cloud.qdrant.io/sla" }
  - id: multi-az-placement
    tag: Premium-tier
    icon: trophy
    tone: orange
    title: Multi-AZ Placement
    points:
      - label: Mechanics
        text: Qdrant Cloud places your shard replicas across three availability zones, so each shard has a replica in a different zone. Traffic is routed between zones automatically, so the cluster stays available if one zone goes down. Enable Multi-AZ Deployment when you create the cluster.
      - label: Guarantees
        text: An uptime SLA of up to 99.95% on the Premium tier with Multi-AZ enabled. Traffic reroutes across zones automatically, with no client-side changes.
    link: { label: Start Free, href: "https://cloud.qdrant.io/signup" }
---
