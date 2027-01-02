---
section: feature-grid
weight: 20
header:
  title: Let Qdrant Manage the Clusters While Your Data Stays in Your Environment
  description: Run the data plane in your own cloud account or on-premises data center and let Qdrant Cloud manage the clusters.
  # The paragraph on the right of the heading (the kit's hybrid-cloud.tsx, design lead, 2026-12-15).
  layout: split
items:
- icon: layout-dashboard
  title: Provision, scale, and monitor from the Qdrant Cloud Console.
  text: Provision and manage Hybrid Cloud clusters from the same Qdrant Cloud Console you use for fully managed clusters.
  link:
    label: Start Free on Managed Qdrant Cloud
    href: https://cloud.qdrant.io/signup
  wide: true
  # On the page, not a card (design lead, 2026-12-15).
  plain: true
  visual:
    name: console-pick-card
- icon: shield-check
  title: Keep vectors, indexes, and backups inside your own infrastructure.
  text: Your data plane runs in your environment. Qdrant Cloud receives telemetry, metrics, and status information only. User data stays in your environment.
- icon: split
  title: Know which parts you own and which parts Qdrant operates.
  text: You run the Kubernetes environment, storage, and load balancer. Qdrant configures and manages your Qdrant clusters. The diagram below shows each part.
- icon: container
  title: Deploy into EKS, GKE, AKS, or any other standard-compliant Kubernetes cluster.
  text: Hybrid Cloud supports any conformant Kubernetes distribution, so you bring the cluster you already operate.
columns: 3
appearance: cards
marker: icon
---
