---
# What Private Cloud includes, from the Private Cloud docs (the kit's privateIncluded, a proposal, PMM 2026-12-09):
# six cards in two full rows of three, and the paragraph with its button on the right of the heading (the kit's
# private-cloud.tsx, design lead, 2026-12-15; a bento until then).
section: feature-grid
weight: 30
header:
  title: Operate Qdrant With the Tools Your Platform Team Already Uses
  description: Private Cloud adds the Qdrant Operator and Qdrant Enterprise Support Services to the open source engine, in any Kubernetes cluster.
  action: { label: Read the Private Cloud Docs, href: /documentation/private-cloud/ }
  layout: split
items:
  - icon: lock
    title: Keep Every Connection Inside Your Network
    text: Mirror the images and Helm charts into your own registry. Your databases, data, API keys, backups, and logs stay with you.
    link: { label: Read the Setup Docs, href: /documentation/private-cloud/private-cloud-setup/ }
  - icon: boxes
    title: Manage Clusters With the Kubernetes API
    text: Create and change clusters as `QdrantCluster` resources. The same Qdrant Operator that powers Managed Cloud and Hybrid Cloud carries out the changes.
    link: { label: Read About Managing a Cluster, href: /documentation/private-cloud/qdrant-cluster-management/ }
  - icon: circle-arrow-up
    title: Upgrade With Zero Downtime and Scale as You Grow
    text: Upgrade Qdrant with zero downtime on replicated clusters, and scale up, down, or out with automatic shard rebalancing.
  - icon: database-backup
    title: Back Up and Restore in Your Own Account
    text: Create snapshots, schedules, and restores as Kubernetes resources. Each backup is a volume snapshot in your own Kubernetes cluster and cloud account.
    link: { label: Read the Backup Docs, href: /documentation/private-cloud/backups/ }
  - icon: activity
    title: Monitor With Prometheus and Your Own Log Tooling
    text: Scrape metrics in Prometheus format from the cluster exporter, and read logs with kubectl or your own log tooling.
    link: { label: Read the Monitoring Docs, href: /documentation/private-cloud/logging-monitoring/ }
  - icon: key-round
    title: Set Authentication, TLS, and Audit Logging per Cluster
    text: Configure authentication, TLS, and audit logging on each `QdrantCluster` resource.
columns: 3
appearance: cards
marker: icon
---
