---
# What the team takes on (the kit's privateFit, a proposal, PMM 2026-12-09), beside the kit's "layers" drawing
# (styled/private-ops.tsx, the one of its three options the product marketing lead picked, 2026-12-11).
section: feature-rows
weight: 50
rows:
  - tag: What You Operate
    title: Private Cloud Puts Every Operation in Your Team's Hands
    text: Your team runs every operation as a Kubernetes resource. The Qdrant Cloud Console, CLI, and API come with Managed Cloud and Hybrid Cloud.
    points:
      - text: Plan capacity for the cluster exporter, which ships in the Private Cloud Helm chart and runs with every installation.
      - text: Scale volumes vertically when your CSI driver and StorageClass allow volume expansion.
      - text: Set replication and availability-zone spreading separately, since each has its own configuration.
      - text: Start the Operator on its default scope, the least permissions it needs in your Kubernetes cluster.
    visual:
      name: diagram
      diagram: styled/private-ops
      aspect: 552 / 420
      label: What runs where in Private Cloud, boxes inside boxes. Your infrastructure holds a Kubernetes cluster with the Qdrant Operator, cluster manager, and cluster exporter, each installed by Helm chart, and a Qdrant cluster of three nodes, each with a replica of the same three shards. Beside it, the StorageClass on CSI, the load balancer, and the image registry, mirrored. The deployment is air-gapped, with no Qdrant Cloud connectivity.
    visualFrame: none
---
