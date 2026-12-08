---
title: Cluster Deployment
short_description: "Compare the ways to run dedicated Qdrant clusters: Managed Cloud, Hybrid Cloud, Private Cloud, and open source."
description: "Choose how to run dedicated Qdrant clusters. Compare Managed Cloud, Hybrid Cloud, Private Cloud, and open source by where clusters run, who operates them, how you manage them, and which features each includes."
weight: 5
partition: deploy
---

# Dedicated Cluster Deployment Models

If you've [decided](/documentation/deployment-options/) that dedicated clusters fit your workload, the next choice is how to run them. There are four deployment models:

- **[Managed Cloud](/documentation/cloud/)**: Qdrant runs the clusters for you on AWS, GCP, or Azure.
- **[Hybrid Cloud](/documentation/hybrid-cloud/)**: the clusters run in your own Kubernetes, and you manage them through Qdrant Cloud.
- **[Private Cloud](/documentation/private-cloud/)**: the clusters run in your own Kubernetes, and you manage them yourself with the Qdrant Operator, with no connection to Qdrant Cloud.
- **[Open source (OSS)](/documentation/installation/)**: you install and operate Qdrant yourself, for example with Docker or the Helm chart.

## Choose a Deployment Model

{{< island
    path="content/documentation/headless/deployment-options/responsibilities"
    ratio="740 / 478"
    title="Who runs each layer of a dedicated cluster, and where it runs, in each deployment model."
>}}
![Hybrid Cloud: your infrastructure holds your Kubernetes, which holds the Qdrant Operator and Agent, run by Qdrant, and the cluster they run, which holds your collections. Your application sends requests to your collections. The Cloud Console in Qdrant Cloud, run by Qdrant, manages the Operator. You choose the cluster settings in it. You run the infrastructure and Kubernetes.](/documentation/deployment-options/responsibilities.svg)
{{< /island >}}

| | Managed | Hybrid | Private | OSS |
| --- | --- | --- | --- | --- |
| Where clusters run | Qdrant-owned infrastructure on AWS, GCP, or Azure | Your Kubernetes clusters, in any environment | Your Kubernetes clusters, in any environment | Any infrastructure you run, such as Docker or Kubernetes |
| Who operates the cluster | Qdrant | Qdrant Cloud, through an Operator in your Kubernetes cluster | You, with the Qdrant Operator | You |
| Management | Cloud Console, [Cloud API](/documentation/cloud-automation/cloud-api/), [CLI](/documentation/cloud-automation/cloud-cli/), and [Terraform](/documentation/cloud-automation/terraform/) | The same tools as Managed Cloud | Kubernetes resources | Your own tooling |
| Where your data lives | Qdrant-managed volumes | Inside your network | Inside your network | Inside your network |
| Read more | [Managed Cloud](/documentation/cloud/) | [Hybrid Cloud](/documentation/hybrid-cloud/) | [Private Cloud](/documentation/private-cloud/) | [Installation](/documentation/installation/) |

## Features by Deployment Model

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
