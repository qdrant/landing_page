---
# The kit's ArchitectureDiagram with the library's content (web/content/platform.ts, hybridArchitecture), its title and
# description as the kit's Hybrid Cloud page sets them (web/pages/hybrid-cloud.tsx, a proposal, PMM 2026-12-09).
section: architecture-diagram
weight: 25
layout: hybrid
header:
  kicker: Qdrant Hybrid Cloud
  title: How Your Cluster Connects to Qdrant Cloud
  description: The Cloud Agent in your cluster opens outbound connections to Qdrant Cloud, and your data plane stays in your Kubernetes cluster.
  action:
    label: See the Quickstart
    href: "/documentation/hybrid-cloud/hybrid-cloud-setup/"
control:
  title: Qdrant Cloud
  label: Control plane
data:
  title: Your Kubernetes cluster
  label: Data plane
rows:
- control:
    name: Qdrant Cloud control plane
    detail: api.cloud.qdrant.io · grpc.cloud.qdrant.io
  data:
  - name: Cloud Agent
  links:
  - note: "01"
    to: control
  - note: "02"
    to: control
- control:
    name: Container registry
  data:
  - name: Qdrant clusters
  links:
  - note: "03"
    to: data
- control:
    name: Qdrant Cloud Console
  data:
  - name: Qdrant Operator
- data:
  - name: Load balancers
  - name: Block storage
legend:
- note: "01"
  icon: arrow-up-right
  text: The Cloud Agent in your cluster opens outbound connections to api.cloud.qdrant.io and grpc.cloud.qdrant.io on port 443.
- note: "02"
  icon: activity
  text: Qdrant Cloud receives telemetry, metrics, and status information only.
- note: "03"
  icon: package
  text: Qdrant operates the control plane, the Kubernetes Operator, and the container registry that delivers Qdrant container images to your cluster.
- note: "04"
  icon: server
  text: You own the Kubernetes environment, the load balancers, and block storage.
dataNote: "04"
footnote: No user data leaves your environment.
---
