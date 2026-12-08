---
# Data access isolation and encryption (security.ts securityIsolation).
section: feature-grid
weight: 30
header: { title: Data Access Isolation and Encryption, description: "For Qdrant Cloud, customers can expect:" }
items:
  - icon: container
    title: Cluster Isolation
    text: "Hardened, unprivileged containers, isolated from one another."
    link: { label: Explore Cluster Isolation, href: "/documentation/cloud-security/#managed-cloud" }
  - icon: lock-keyhole
    title: "Encryption in Transit, at Rest"
    text: "Data protected in transit with TLS and storage volumes encrypted at rest. [Premium](/documentation/cloud-premium/) customers can encrypt their data at rest using their own keys."
    link: { label: See How Encryption Works, href: "/documentation/cloud-security/#managed-cloud" }
  - icon: square-activity
    title: Telemetry and Logs
    text: "Originate from Qdrant cluster, but then are pushed to Qdrant's US management plane."
    link: { label: Monitor Your Clusters, href: "/documentation/cloud/cluster-monitoring/" }
  - icon: globe-lock
    title: In-region Data Residency
    text: Data in Qdrant clusters stored only in the cluster's deployment region.
    link: { label: Choose Your Region, href: "/documentation/cloud/create-cluster/#create-a-cluster" }
columns: 2
appearance: cards
marker: icon
tones: mixed
---
