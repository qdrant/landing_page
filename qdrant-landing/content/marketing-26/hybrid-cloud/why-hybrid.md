---
section: feature-grid
weight: 20
header:
  kicker: Why Teams Choose Hybrid Cloud
  title: Fully Managed, Without Access to Your Data
  description: When data residency or compliance requirements mean vectors must stay inside your infrastructure, Hybrid Cloud delivers the managed-service experience with your data plane running entirely inside your own cloud account or on-premise datacenter.
items:
- icon: layout-dashboard
  title: Provision, scale, and monitor from one console.
  text: Hybrid Cloud clusters are provisioned and managed from the same Qdrant Cloud Console used for fully managed clusters, giving you a single interface for every deployment type.
  link:
    label: Start Free on Managed Qdrant Cloud
    href: https://cloud.qdrant.io/signup
  wide: true
  visual:
    name: console-pick-card
- icon: shield-check
  title: Vectors, indexes, and backups live inside your own infrastructure.
  text: 'Qdrant operates the control plane; your data plane runs in your environment and Qdrant Cloud receives operational metadata only: cluster health, resource usage, and collection names and counts. No user data leaves your environment.'
- icon: split
  title: A clear split between what you own and what Qdrant operates.
  text: You own the Kubernetes environment, the load balancers, and block storage. Qdrant operates the control plane, the Kubernetes Operator, and the container registry that delivers Qdrant container images to your cluster.
- icon: container
  title: Deploy into EKS, GKE, AKS, or any other standard-compliant Kubernetes cluster.
  text: Hybrid Cloud supports any conformant Kubernetes distribution, so you bring the cluster you already operate.
columns: 3
appearance: cards
marker: icon
tones: mixed
---
