---
section: comparison-table
weight: 70
layout: matrix
header:
  kicker: Deployment Models
  title: What Resilience You Get on Each Deployment Model
  description: The capabilities above apply to Qdrant Cloud. The same resilience primitives run across every deployment model.
  action: { label: Compare Deployment Models (Docs), href: /documentation/cloud/ }
columns:
  - { label: Managed Cloud, icon: cloud }
  - { label: Hybrid Private, icon: layers }
  - { label: Self-Hosted OSS, icon: server }
groups:
  - rows:
      - { label: Replication Factor (Set in Console), values: [true, true, true] }
      - { label: Automatic Failover (with RF 2+), values: [true, true, true] }
      - label: Multi-A-Z
        values: ["Premium, Enabled at creation", Your Kubernetes placement, "Customer operated, no topology aware shard distribution"]
      - { label: Zero-downtime Upgrades, values: [Replicated, Replicated, Manual] }
      - { label: Auto Rebalance, values: [true, true, false] }
      - label: Backups
        values: [Scheduled + on-demand (all paid), Scheduled + on-demand (all paid), Snapshot API]
      - label: Uptime SLA
        values: [99.5% / 99.9% Premium / 99.95% Premium + Multi-AZ, Your Infrastructure, false]
---
