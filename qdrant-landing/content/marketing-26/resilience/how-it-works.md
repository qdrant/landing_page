---
section: feature-grid
weight: 20
header:
  title: How Resilience Works on Qdrant Cloud
  description: Run at least 3 nodes with replication factor 2 or higher and the capabilities below apply to your cluster.
  action: { label: Configure a Replicated Cluster (Docs), href: /documentation/cloud/configure-cluster/ }
columns: 3
appearance: cells
tones: blue
items:
  - { icon: copy, title: Replication, text: "Equal copies of every shard, kept across your nodes." }
  - { icon: file-x, title: Failover, text: Searches and writes continue when a node goes down. }
  - { icon: refresh-cw, title: Rolling Upgrades, text: Updates move through one node at a time while the rest serve traffic. }
---
