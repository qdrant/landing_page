---
title: Deployment Options
short_description: "Compare the ways to deploy Qdrant: dedicated clusters, Serverless, and Qdrant Edge, and for dedicated clusters, Managed Cloud, Hybrid Cloud, Private Cloud, and open source."
description: "Choose how to deploy Qdrant. Compare dedicated clusters, Serverless, and Qdrant Edge, then compare Managed Cloud, Hybrid Cloud, Private Cloud, and open source for dedicated clusters."
weight: 105
partition: deploy
---

# Deployment Options

You can deploy Qdrant in three ways:

- **[Dedicated clusters](#dedicated-cluster-deployment-models)** are Qdrant clusters with nodes that you size, configure, and scale. Run them in Qdrant Managed Cloud, in your own Kubernetes with Hybrid Cloud or Private Cloud, or self-host open source (OSS) Qdrant.
- **[Serverless](/documentation/serverless/)** is vector search with no nodes to provision, no capacity to plan, and no index parameters to tune. Qdrant operates it, scales capacity with demand, and you pay for what you use.
- **[Qdrant Edge](/documentation/edge/)** is an embedded vector search engine that runs inside your application process, on devices such as robots, kiosks, and mobile phones.

<aside role="status">Qdrant Serverless and Edge are in beta.</aside>

## Compare Deployment Options

| | Dedicated clusters | Serverless | Qdrant Edge |
|---|---|---|---|
| Where it runs | Qdrant Managed Cloud on AWS, GCP, or Azure, or your own infrastructure | Qdrant Managed Cloud, in the region you choose | Inside your application process |
| Who operates it | Qdrant, or you, depending on the [deployment model](#dedicated-cluster-deployment-models) | Qdrant | You, as part of your application |
| Sizing and scaling | You choose CPU, RAM, and node count | Handled by the platform | Determined by the resources of the device |
| Architecture | Client-server | Client-server | Embedded in your application |
| Use cases | Larger single-tenant workloads, low latency, and full control over configuration | Multi-tenant applications, uneven traffic, and changing data volumes | Low-latency, on-device search with limited or intermittent connectivity |
| Read more | [Dedicated clusters](#dedicated-cluster-deployment-models) | [Qdrant Serverless](/documentation/serverless/) | [What Is Qdrant Edge?](/documentation/edge/) |

## Clients and APIs

Each deployment option has its own way to connect:

- **Dedicated clusters** have REST and gRPC APIs, and you connect with the official [client libraries](/documentation/interfaces/#dedicated-clusters), such as `QdrantClient` in Python.
- **Serverless** spaces have REST and gRPC APIs on a single endpoint. Each official client library includes a separate [Serverless client](/documentation/interfaces/#serverless), such as `QdrantServerless` in Python.
- **Qdrant Edge** runs inside your application, so it has no network API. You use the `EdgeShard` type from the [Python or Rust library](/documentation/interfaces/#edge).

All three share the same query API, but some features and behaviors differ. See [API Differences](/documentation/interfaces/#api-differences).

## Dedicated Cluster Deployment Models

You can run dedicated clusters in four ways:

- **[Managed Cloud](/documentation/cloud/)**: Qdrant runs the clusters for you on AWS, GCP, or Azure.
- **[Hybrid Cloud](/documentation/hybrid-cloud/)**: the clusters run in your own Kubernetes, and you manage them through Qdrant Cloud.
- **[Private Cloud](/documentation/private-cloud/)**: the clusters run in your own Kubernetes, and you manage them yourself with the Qdrant Operator, with no connection to Qdrant Cloud.
- **[Open source (OSS)](/documentation/installation/)**: you install and operate Qdrant yourself, for example with Docker or the Helm chart.

### Choose a Deployment Model

| | Managed | Hybrid | Private | OSS |
| --- | --- | --- | --- | --- |
| Where clusters run | Qdrant-owned infrastructure on AWS, GCP, or Azure | Your Kubernetes clusters, in any environment | Your Kubernetes clusters, in any environment | Any infrastructure you run, such as Docker or Kubernetes |
| Who operates the cluster | Qdrant | Qdrant Cloud, through an Operator in your Kubernetes cluster | You, with the Qdrant Operator | You |
| Management | Cloud Console, [Cloud API](/documentation/cloud-automation/cloud-api/), [CLI](/documentation/cloud-automation/cloud-cli/), and [Terraform](/documentation/cloud-automation/terraform/) | The same tools as Managed Cloud | Kubernetes resources | Your own tooling |
| Where your data lives | Qdrant-managed volumes | Inside your network | Inside your network | Inside your network |
| Read more | [Managed Cloud](/documentation/cloud/) | [Hybrid Cloud](/documentation/hybrid-cloud/) | [Private Cloud](/documentation/private-cloud/) | [Installation](/documentation/installation/) |

### Features by Deployment Model

Qdrant supports multiple deployment models to match different infrastructure and operational needs. The right option depends on your security constraints and operational model: Qdrant-managed infrastructure ([Managed Cloud](/documentation/cloud/)), shared responsibility with your own clusters ([Hybrid Cloud](/documentation/hybrid-cloud/)), or full ownership and independence ([Private Cloud](/documentation/private-cloud/) or [Open Source](https://github.com/qdrant/qdrant)).

| Feature | Benefits | Managed | Hybrid | Private | OSS |
| :---- | :---- | :---: | :---: | :---: | :---: |
| Deployment | Choose how and where to deploy your Qdrant vector database based on your infrastructure needs. | ✅ | ✅ | ✅ | ✅ |
| High Availability | Automatic failover and replication to ensure your vector search is always available. | ✅ | ✅ | ✅ | ❌ |
| Zero-Downtime Upgrades | Upgrade your Qdrant database without any service interruption using replication. | ✅ | ✅ | ✅ | ❌ |
| Monitoring & Alerting | Built-in monitoring and alerting to observe the health and performance of your clusters. | ✅ | ✅ | ❌ | ❌ |
| Central Management UI | A unified console to create, configure, and manage all your Qdrant database clusters. | ✅ | ✅ | ❌ | ❌ |
| Horizontal & Vertical Scaling | Scale your clusters up, down, or out with automatic shard rebalancing and resharding support. | ✅ | ✅ | ✅ | ❌ |
| Backups & Disaster Recovery | Automated backups and restore functionality to ensure data durability and graceful recovery. | ✅ | ✅ | ✅ | ❌ |
| Data Privacy & Control | Keep all user data within your own infrastructure and network, not accessible by external parties. | ❌ | ✅ | ✅ | ✅ |
| Multi-Cloud & On-Premises | Deploy on AWS, GCP, Azure, on-premises, or edge locations based on your requirements. | ❌ | ✅ | ✅ | ✅ |
| Enterprise Support | Access to Qdrant's enterprise support services for production deployments. | ✅ | ✅ | ✅ | ❌ |
| No Infrastructure Management | Qdrant fully manages your infrastructure, so you can focus on building your application. | ✅ | ❌ | ❌ | ❌ |

## Shared Responsibility

In Qdrant Cloud, what you operate and what Qdrant operates depends on the deployment model. For a comparison of Managed Cloud, Hybrid Cloud, and Private Cloud by area, see [Shared Responsibility](/documentation/deployment-options/shared-responsibility/).

With open source Qdrant, there is no shared responsibility: you own and operate everything yourself.
