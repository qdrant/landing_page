---
section: feature-grid
weight: 30
header:
  kicker: Cluster Configuration
  title: Configure the Right Resilience for Your Workload
  description: "Replication and node count give you high availability. Multi-AZ is the zone-resilience upgrade on top, for teams that need to survive a full availability-zone outage. These three properties define your cluster's resilience on Qdrant Cloud:"
columns: 3
marker: none
items:
  - title: Replication Factor
    points:
      - { label: What Qdrant Cloud Does, text: Keeps equal copies of every shard across your nodes }
      - { label: What it Means, text: Searches and writes continue when a node goes down. }
    visual:
      name: cluster-diagram
      diagram:
        kind: replicas
        nodes:
          - { label: N1, shards: [SHARD A, SHARD B] }
          - { label: N2, shards: [SHARD B, SHARD C] }
          - { label: N3, shards: [SHARD C, SHARD A] }
  - title: Node Count
    points:
      - { label: What Qdrant Cloud Does, text: Distributes shard replicas across more nodes. }
      - { label: What it Means, text: More headroom for your cluster to stay healthy. }
    visual:
      name: cluster-diagram
      diagram:
        kind: request
        request: CLIENT REQUEST
        nodes:
          - { label: N1, shards: [SHARD A, SHARD B] }
          - { label: N2, shards: [SHARD B, SHARD C], down: true }
          - { label: N3, shards: [SHARD C, SHARD A] }
  - title: Multi-AZ
    points:
      - { label: What Qdrant Cloud Does, text: Spreads those nodes across three availability zones. }
      - { label: What it Means, text: Your cluster stays up across a full zone outage. }
    visual:
      name: cluster-diagram
      diagram:
        kind: request
        request: CLIENT REQUEST
        nodes:
          - { label: AZ-A, shards: [SHARD A, SHARD B] }
          - { label: AZ-B, shards: [SHARD B, SHARD C], down: true }
          - { label: AZ-C, shards: [SHARD C, SHARD A] }
  - title: Multi-AZ
    icon: boxes
    wide: true
    visualPlacement: center
    visual: { name: zone-globe }
    points:
      - { icon: circle-plus, text: Enabled at cluster creation }
      - { icon: gem, text: Available on the Premium tier }
      - { icon: map-pin, text: "Changes where your replicas are placed, not how many" }
      - { icon: box, text: "Without it, a multi-node cluster keeps all replicas in one zone" }
    link: { label: Read Documentation, href: /documentation/scaling/distributed_deployment/ }
---
