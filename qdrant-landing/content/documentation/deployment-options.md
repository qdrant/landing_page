---
title: Deployment Options
short_description: "Compare the ways to deploy Qdrant: dedicated clusters, Serverless, and Qdrant Edge, and for dedicated clusters, Managed Cloud, Hybrid Cloud, Private Cloud, and open source."
description: "Choose how to deploy Qdrant. Compare dedicated clusters, Serverless, and Qdrant Edge, then compare Managed Cloud, Hybrid Cloud, Private Cloud, and open source for dedicated clusters, including who is responsible for what in each model."
weight: 105
partition: deploy
aliases:
  - /documentation/shared-responsibility/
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

## Shared Responsibility in Qdrant Cloud

Qdrant Cloud comes in three deployment models. They differ in where the data plane runs, how much infrastructure you own, and what Qdrant operates for you. The tables show who is responsible for each area. Each cell gives the short answer, and the notes and links give the detail.

With open source Qdrant, there is no shared responsibility: you own and operate everything yourself.

### Deployment Models Compared

| | Managed Cloud | Hybrid Cloud | Private Cloud |
|---|---|---|---|
| **Data plane** | Qdrant-operated cloud (AWS, GCP, Azure) | Your Kubernetes | Your Kubernetes |
| **Control plane** | Qdrant Cloud Console | Qdrant Cloud Console | Your own tooling |
| **Management UI** | Qdrant Cloud Console | Qdrant Cloud Console | None |
| **Kubernetes management** | Qdrant | You | You |
| **Qdrant components in your cluster** | Qdrant | Qdrant manages and updates them | You |
| **Cluster management** | You, in the Console | You, in the Console | You, in the Kubernetes API |
| **Access to your data by Qdrant** | Restricted and audited ([Trust Center](https://qdrant.to/trust-center)) | Telemetry and metadata only (see [Hybrid Cloud Architecture](/documentation/hybrid-cloud/#hybrid-cloud-architecture)) | None |
| **Telemetry shared with Qdrant** | Yes | Yes | No |
| **Integrated monitoring and alerting** | Yes | Yes | No |
| **Air-gapped operation** | No | No | Yes |

In all three models, the Qdrant Kubernetes Operator applies your cluster changes.

### Infrastructure

| Area | Managed Cloud | Hybrid Cloud | Private Cloud |
|---|---|---|---|
| **Cloud accounts and infrastructure** | You pick the provider and region. Qdrant operates it | You | You |
| **Kubernetes provisioning** | Qdrant | You. Qdrant installs its components in your namespace. See [Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/) | You |
| **Node OS and Kubernetes patching** | Qdrant | You | You |
| **Qdrant cluster management** | The Operator, from your Console settings | The Operator, from your Console settings, inside its namespace | The Operator, from the Kubernetes API |
| **Storage** | Qdrant | You provide storage classes | You provide storage classes |

### Upgrades

| Area | Managed Cloud | Hybrid Cloud | Private Cloud |
|---|---|---|---|
| **Qdrant cluster upgrades** | You start them. See [Update Clusters](/documentation/cloud/cluster-upgrades/) | You start them | You start them |
| **Operator and Agent upgrades** | Qdrant | Qdrant, automatically. You cannot defer or roll back | You, manually |
| **Infrastructure vulnerability fixes** | Qdrant | You patch your cluster. Qdrant patches its components | You |
| **Client SDK upgrades** | You | You | You |

In all three models, you choose when to upgrade a Qdrant cluster, and the Operator runs it as a rolling upgrade. On a replicated cluster, there is no downtime.

### Networking

| Area | Managed Cloud | Hybrid Cloud | Private Cloud |
|---|---|---|---|
| **Internal networking** | Qdrant. Premium adds [private connections](/documentation/cloud-premium/#private-network-connectivity) | You. The Operator sets the pod network policies | You. The Operator sets the pod network policies |
| **IP restrictions** | You set the ranges in the Console | You set them on your load balancer or ingress | You |
| **Firewall and ingress** | Qdrant | You. Allow outbound port 443 to `grpc.cloud.qdrant.io` and `api.cloud.qdrant.io`. Also allow `registry.cloud.qdrant.io` for images and Helm charts, unless you [mirror them](/documentation/hybrid-cloud/hybrid-cloud-setup/#mirroring-images-and-charts) | You |
| **DNS** | Qdrant provisions the endpoint | You | You |

### Access Control

| Area | Managed Cloud | Hybrid Cloud | Private Cloud |
|---|---|---|---|
| **Console roles** | You, with [Cloud RBAC](/documentation/cloud-account-setup/rbac/) | You, with Cloud RBAC | Not available |
| **Cluster API keys** | You, in the Console or API. See [Authentication](/documentation/cloud/authentication/) | You, in your own systems | You, in your own systems |
| **SSO** | You, on [Premium](/documentation/cloud-premium/#enterprise-single-sign-on-sso) | You, on Premium | Not provided |
| **Infrastructure IAM** | Qdrant | You | You |

### Availability

| Area | Managed Cloud | Hybrid Cloud | Private Cloud |
|---|---|---|---|
| **Replication** | You set the factor | You set the factor and provide enough nodes | You set the factor |
| **Automated failover** | Qdrant | The Operator for the database. You for Kubernetes | The Operator for the database. You for Kubernetes |
| **Backups** | You schedule them. Qdrant stores them. See [Backups](/documentation/cloud/backups/) | You schedule them. They are stored in your account | You schedule and store them |
| **Disaster recovery** | You set the recovery goals and start restores | You, for Kubernetes and storage | You, for Kubernetes and storage |

### Monitoring and Logging

| Area | Managed Cloud | Hybrid Cloud | Private Cloud |
|---|---|---|---|
| **Infrastructure monitoring** | Qdrant | You monitor Kubernetes. Qdrant monitors its components | You |
| **Database metrics** | Qdrant collects them. You can also scrape them. See [Monitor Clusters](/documentation/cloud/cluster-monitoring/) | The Prometheus Agent collects them. You can also scrape them | You scrape `/metrics` |
| **Alerting** | Fixed email alerts. See [Cluster Alerts](/documentation/cloud/cluster-alerts/) | The same fixed email alerts | You build all alerting |
| **Audit logs** | You turn on [audit logging](/documentation/cloud/configure-cluster/#audit-logging) on paid clusters | You collect and keep the database logs | You collect and keep all logs |
| **Log forwarding to a SIEM** | You download the logs through the API | You | You |

### Notes on Hybrid Cloud

**Operator permissions.** The Operator stays inside the namespace that you chose, with least-privilege RBAC. To see its permissions, run `kubectl get role -n <your-qdrant-namespace>`. A Kubernetes [ResourceQuota](https://kubernetes.io/docs/concepts/policy/resource-quotas/) on that namespace caps the CPU, memory, and storage that the Operator can allocate. The Operator does not scale your Kubernetes cluster.

**IP restrictions.** Qdrant is not in the traffic path to your clusters. Cluster creation offers the service type, the service annotations, and the load balancer source ranges, but your cloud provider and Kubernetes setup enforce them, and a setup can ignore the source ranges. See [Exposing Qdrant clusters](/documentation/hybrid-cloud/hybrid-cloud-cluster-creation/#exposing-qdrant-clusters-to-your-client-applications).

**Connectivity.** On AWS, Qdrant can set up a private link for the Agent traffic to the management plane. For the hosts to allow, see [Hybrid Cloud](/documentation/hybrid-cloud/).
