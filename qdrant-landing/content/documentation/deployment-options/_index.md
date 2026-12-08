---
title: Deployment Options
short_description: "Compare the ways to deploy Qdrant: dedicated clusters, Serverless, and Qdrant Edge."
description: "Choose how to deploy Qdrant. Compare dedicated clusters, Serverless, and Qdrant Edge by where they run, who operates them, how they scale, and what they are for."
weight: 105
partition: deploy
---

# Deployment Options

You can deploy Qdrant in three ways:

- **[Dedicated clusters](/documentation/deployment-options/cluster-deployment/)** are Qdrant clusters with nodes that you size, configure, and scale. Run them in Qdrant Managed Cloud, in your own Kubernetes with Hybrid Cloud or Private Cloud, or self-host open source (OSS) Qdrant.
- **[Serverless](/documentation/serverless/)** is vector search with no nodes to provision, no capacity to plan, and no index parameters to tune. Qdrant operates it, scales capacity with demand, and you pay for what you use.
- **[Qdrant Edge](/documentation/edge/)** is an embedded vector search engine that runs inside your application process, on devices such as robots, kiosks, and mobile phones.

<aside role="status">Qdrant Serverless and Edge are in beta.</aside>

{{< island
    path="content/documentation/headless/deployment-options/where-it-runs"
    ratio="740 / 411"
    title="Where each deployment option runs, and how your application communicates with it."
>}}
![Dedicated clusters: your application sends requests over the network to a cluster of three nodes. Each node has its own CPU, RAM, and disk. The cluster runs in Qdrant Cloud or on your own infrastructure.](/documentation/deployment-options/where-it-runs.svg)
{{< /island >}}

## Compare Deployment Options

| | Dedicated clusters | Serverless | Qdrant Edge |
|---|---|---|---|
| Where it runs | Qdrant Managed Cloud on AWS, GCP, or Azure, or your own infrastructure | Qdrant Managed Cloud, in the region you choose | Inside your application process |
| Who operates it | Qdrant, or you, depending on the [deployment model](/documentation/deployment-options/cluster-deployment/) | Qdrant | You, as part of your application |
| Sizing and scaling | You choose CPU, RAM, and node count | Handled by the platform | Determined by the resources of the device |
| Architecture | Client-server | Client-server | Embedded in your application |
| Use cases | Larger single-tenant workloads, low latency, and full control over configuration | Multitenant applications, uneven traffic, and changing data volumes | Low-latency, on-device search with limited or intermittent connectivity |
| Read more | [Dedicated clusters](/documentation/deployment-options/cluster-deployment/) | [Qdrant Serverless](/documentation/serverless/) | [What Is Qdrant Edge?](/documentation/edge/) |

Dedicated clusters come in four deployment models: [Managed Cloud](/documentation/cloud/), [Hybrid Cloud](/documentation/hybrid-cloud/), [Private Cloud](/documentation/private-cloud/), and [open source](/documentation/installation/). They differ in where the clusters run and who operates them. To compare them, see [Cluster Deployment](/documentation/deployment-options/cluster-deployment/).
