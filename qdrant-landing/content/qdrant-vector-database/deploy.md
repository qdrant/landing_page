---
# The deployment story: one stage beside the tabs, its rest frame (the infrastructure) first, then a layer per tab.
section: feature-tabs
weight: 60
layout: vertical
next: true
autoplay: 7500
autoplayDelay: 3000
header:
  title: Qdrant Operates in Our Cloud or Yours
  description: On Managed Cloud, Qdrant runs your cluster on AWS, GCP, or Azure. On Hybrid Cloud and Private Cloud, the cluster lives in your own Kubernetes. All three use the same Qdrant Operator.
  action: { label: Learn More About Deployment Models, href: /documentation/shared-responsibility/ }
stage: { name: diagram, diagram: deploy-stage, width: 760, aspect: "2 / 1", phoneAspect: "360 / 704", follow: true }
items:
  - id: sharding
    icon: split
    title: Sharding and Replication
    text: Add nodes and Qdrant Cloud rebalances the shards. Replicate each shard across nodes, and the cluster keeps serving through node failures and rolling upgrades.
    link: { label: Explore Qdrant Cloud Resilience, href: /resilience/ }
  - id: multi-az
    icon: earth
    title: Clusters Across Availability Zones
    text: On the Premium tier, Qdrant Cloud places each shard's replicas in different availability zones (AZs) of one region. If one zone goes down, the replicas in the other zones keep serving.
    link: { label: Learn More About Multi-AZ Clusters, href: "/documentation/cloud-premium/#multi-az-clusters" }
  - id: multitenancy
    icon: users
    title: Multitenancy
    text: Partition tenants by a payload field, and promote a growing tenant to its own shard.
    link: { label: Read the Multitenancy Guide, href: /documentation/deploy-and-scale/multitenant-search/ }
  - id: metrics
    icon: chart-line
    title: Metrics and Alerts
    text: Scrape the OpenMetrics endpoints with Prometheus or Datadog. On Managed and Hybrid Cloud, the account owner also gets email alerts.
    link: { label: Explore Qdrant Cloud Observability, href: /observability/ }
---
