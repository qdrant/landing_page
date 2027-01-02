---
# What Qdrant can access (security.ts securityAccess).
section: comparison-table
weight: 60
layout: matrix
header: { title: "Across All Deployment Modes, Here Is What Qdrant Can Access" }
columns:
  - { label: Qdrant Cloud, icon: cloud }
  - { label: Hybrid Cloud, icon: layers }
  - { label: Private Cloud, icon: server }
groups:
  - rows:
      - label: "Infrastructure metrics (CPU, memory, disk)"
        values: [Visible to Qdrant, Visible to Qdrant, Not Visible to Qdrant]
      - label: "Cluster metadata (names, labels, collections)"
        values: [Visible to Qdrant, Visible to Qdrant, Not Visible to Qdrant]
      - label: "Vectors, payloads, queries"
        values: [Stays in your cluster, Stays in your cluster, Stays in your cluster]
      - label: "Database, stored data, API keys, backups, logs"
        values:
          - Qdrant Infrastructure
          - "Your infrastructure, no Qdrant access"
          - "Your infrastructure, no Qdrant access"
      - { label: Integrated management and observability, values: [Available, Available, Not available (airgapped)] }
---
