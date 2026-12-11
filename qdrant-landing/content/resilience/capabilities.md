---
# Each capability's icon says what it does, from its copy (the kit, design lead, 2026-12-10): Route for traffic
# routed around unhealthy nodes, RefreshCw for rolling upgrades, DatabaseBackup, and in support.md LifeBuoy and Globe.
section: feature-rows
# The two cards (support.md) continue the capability rows, so the space around their seam is the compact 80px on
# each side, 160px instead of 240px (the kit, design lead, 2026-12-10).
tight: end
weight: 50
cardPattern: depth-haze
header:
  kicker: Capabilities
  title: What Qdrant Cloud Manages, By Tier
  description: These capabilities apply to replicated collections. See cluster configuration above for the node count and replication factor requirements.
  action: { label: Configure a Cluster (Docs), href: /documentation/cloud/configure-cluster/ }
rows:
  - id: automatic-failover
    tag: All replicated clusters
    icon: route
    tone: indigo
    title: Automatic Failover
    points:
      - label: Mechanics
        text: Qdrant Cloud runs health checks across nodes and routes around unhealthy nodes, so queries continue from healthy nodes. Every replica is equal, so there is no primary to promote.
      - label: Guarantees
        text: Qdrant Cloud detects failures and keeps serving traffic from healthy nodes. No client-side changes required.
    link: { label: Set Up a Replicated Cluster (Docs), href: /documentation/cloud/create-cluster/ }
    visual: { name: console-create-cluster }
  - id: zero-downtime-upgrades
    tag: All replicated clusters
    icon: refresh-cw
    tone: blue
    title: Zero-Downtime Upgrades
    points:
      - label: Mechanics
        text: When a new version is available, you choose when to upgrade. Qdrant Cloud upgrades in a rolling fashion. If you are several versions behind, the required intermediate updates run automatically.
      - label: Guarantees
        text: Multi-node clusters where all collections have replication factor 2 or higher stay fully available throughout the upgrade.
    link: { label: Update Your Cluster (Docs), href: /documentation/cloud/cluster-upgrades/ }
    visual: { name: console-cluster-overview }
  - id: backup-recovery
    tag: All paid clusters
    icon: database-backup
    tone: teal
    title: Backups and Disaster Recovery
    points:
      - label: Mechanics
        text: Schedule backups, set days of retention, or take an on-demand backup any time. Backups restore into the same cluster or a new one.
      - label: Guarantees
        text: Restore your cluster to the exact state of any backup within your retention window, including its configuration. No recovery scripts needed, so your team can focus on getting back online.
    link: { label: Back Up Your Cluster (Docs), href: /documentation/cloud/backups/ }
    visual: { name: console-backup-schedule }
---
