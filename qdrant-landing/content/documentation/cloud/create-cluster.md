---
title: Create a Cluster
short_description: "Launch a free or standard Qdrant Cloud cluster on AWS, GCP, or Azure, with options for high availability, GPUs, and Hybrid Cloud."
description: "Create a free or standard Qdrant Cloud cluster on AWS, GCP, or Azure, with high availability, GPU acceleration, and Hybrid Cloud deployment options."
weight: 5
---

# Creating a Qdrant Cloud Cluster

Qdrant Cloud offers two types of clusters: **Free** and **Standard**. [Premium](/documentation/cloud-premium/) customers create Standard clusters with additional options.

## Free Clusters

Free tier clusters are for prototyping and testing. Add a credit card on the **Billing Details** screen to create a free cluster. You will not be charged. Paid clusters also accept an AWS, GCP, or Azure Marketplace subscription. See [Billing & Payments](/documentation/cloud-pricing-payments/#billing).

| Resource   | Value |
|------------|-------|
| RAM        | 1 GB  |
| vCPU       | 0.5   |
| Disk space | 4 GB  |
| Nodes      | 1     |

This configuration supports serving about 1 M vectors of 768 dimensions. The choice of cloud providers and regions is limited.

A free cluster includes:

- Standard support
- Basic monitoring, log access, and alerting
- Version upgrades with downtime
- Manual snapshots and restores through the API only
- No dedicated resources

If unused, free tier clusters are automatically suspended after 1 week, and deleted after 4 weeks of inactivity if not reactivated. To reactivate a suspended cluster, see [Reactivate a Suspended Cluster](/documentation/cloud-pricing-payments/#reactivate-a-suspended-cluster). You can upgrade to a standard cluster at any time.

## Standard Clusters

On top of the Free cluster features, Standard clusters offer:

- Response time and uptime SLAs
- Dedicated resources
- Backup and disaster recovery
- Multi-node clusters for high availability
- Horizontal and vertical scaling
- Monitoring and log management
- Audit logging
- Zero-downtime upgrades for multi-node clusters with replication
- Support for GPUs to optimize indexing (AWS only)

You have a broad choice of regions on AWS, Azure, and Google Cloud. For payment information, see [Billing & Payments](/documentation/cloud-pricing-payments/).

## Create a Cluster

> **Prerequisite:** Provide billing information before creating a cluster.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

![Create Cluster Page](/documentation/cloud/create-cluster.png)

1. Start in the **Clusters** section of the [Cloud Dashboard](https://cloud.qdrant.io/).
2. Select **Clusters** and then click **+ Create**.
3. In the **Create a cluster** screen, select **Free** or **Standard**. Most of the remaining options are only available for standard clusters.
4. Select a provider and region, or a [Hybrid Cloud](/documentation/hybrid-cloud/) environment.
5. Choose the resources, using the table in [Cluster Options](#cluster-options).
6. Review your cluster configuration and pricing, then select **Create**. It takes some time to provision your cluster.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

1. List the cloud providers.

   ```sh
   qcloud cloud-provider list
   ```

1. List the regions of a provider.

   ```sh
   qcloud cloud-region list --cloud-provider aws
   ```

1. List the packages available in a region.

   ```sh
   qcloud package list --cloud-provider aws --cloud-region us-east-1
   ```

1. Create the cluster. The CLI selects the package that matches the CPU and RAM that you give it. Use the `--wait` flag to return when the cluster is healthy.

   ```sh
   qcloud cluster create \
     --cloud-provider aws --cloud-region us-east-1 \
     --cpu 2 --ram 8Gi --nodes 3 --replication-factor 2 \
     --name my-cluster --wait
   ```

   A free cluster has one node, so use the free package and leave out the resources and the node settings:

   ```sh
   qcloud cluster create \
     --cloud-provider aws --cloud-region eu-central-1 \
     --package free2 --name my-cluster --wait
   ```

Each option in [Cluster Options](#cluster-options) has a flag:

| Option | Flag |
|---|---|
| Provider and region | `--cloud-provider` and `--cloud-region` |
| RAM per node | `--ram` |
| vCPU per node | `--cpu` |
| GPU per node | `--gpu` |
| Number of nodes | `--nodes` |
| Multi AZ (Premium) | `--multi-az` |
| Additional disk | `--disk`, the total disk size per node |
| Disk speed tier (AWS) | `--disk-performance`, with `balanced`, `cost-optimised`, or `performance` |

{{< /tab >}}
{{< /tabs >}}

Once provisioned, you can access your cluster on ports 443 and 6333 (REST) and 6334 (gRPC). See [Connect to a Cluster](/documentation/cloud/cluster-access/).

![Cluster configured in the UI](/documentation/cloud/cluster-detail.png)

### Cluster Options

| Option | Choices and rules |
|---|---|
| Provider and region | AWS, GCP, Azure, or your own Hybrid Cloud environment. If you pay through a cloud marketplace, paid clusters are limited to that provider's regions. |
| Qdrant version | A new cluster, free or paid, runs the latest Qdrant version. If you need an older version, contact [Qdrant Support](https://support.qdrant.io/). A cluster that you [restore from a backup](/documentation/cloud/backups/#restore-a-backup) keeps the Qdrant version of the backup. Hybrid Cloud clusters can run any version that Qdrant Cloud offers. To change the version later, see [Update Clusters](/documentation/cloud/cluster-upgrades/). |
| RAM per node | Set from your [sizing estimate](#choose-the-resources). Each node gets a disk with enough space for Qdrant's default collection configuration. |
| vCPU per node | The available vCPU options depend on the RAM you choose. |
| GPU per node | AWS only, for higher RAM configurations. Speeds up indexing for write-heavy workloads. All GPU settings are configured automatically. See [GPUs for Indexing](/documentation/ops-configuration/running-with-gpu/). |
| Number of nodes | Every node has the same size. Use at least 3 for production. |
| High Availability | Sets up 3 or more nodes with replication, as described in [Creating a Production-Ready Cluster](#creating-a-production-ready-cluster). |
| Multi AZ (Premium) | Spreads nodes across availability zones. Chosen at creation only. Needs at least 3 nodes, and the node count must be a multiple of 3. Available in regions with at least 3 availability zones, at a higher rate to cover cross-zone traffic. |
| Additional disk | Add disk when your collection configuration needs more disk per GB of RAM, for example with the `cold` memory tier. You can add or remove disk later. |
| Disk speed tier (AWS) | **Cost-Optimized** (the default), **Balanced**, or **Performance**, from the least to the most IOPS and throughput. Each tier requires a minimum disk size. Faster tiers help write-heavy workloads and configurations with a low RAM cache ratio. You can [change the tier later](/documentation/cloud/cluster-scaling/#changing-disk-speed). |

### Choose the Resources

Estimate the memory and disk for each collection and sum them. For dense vectors:

```text
dense_size = points * replication_factor * dimensions * bytes_per_dim
```

`bytes_per_dim` is 4 for `float32`, 2 for `float16`, 1 for `uint8`, and 0.5 for `turbo4`. For example, one million 768-dimension `float32` points with a replication factor of 2 need about 5.7 GB. On top of the vectors, budget for these:

- The HNSW index, which typically adds 20% to 30%.
- Payloads, payload indexes, and the ID tracker.
- About 20% headroom for the write-ahead log, snapshots, and temporary segments created by the optimizer.

Then size the nodes:

| Decision | Rule |
|---|---|
| RAM per node | Keep usage under 80% of the node's RAM. Above that, the operating system evicts cached pages and latency increases sharply. |
| Number of nodes | `ceil(total_ram_estimate / (node_ram * 0.8))`, and at least 3 for production. A single node typically tops out around 100 million vectors, fewer for high-dimensional `float32` data. |
| Shards per collection | At least 2 per node, so you can add nodes without resharding. 12 is a common choice because it divides evenly across 1, 2, 3, 4, 6, and 12 nodes. By default, a collection gets as many shards as the cluster has nodes. |
| Memory-saving options | [Quantization](/documentation/manage-data/quantization/) reduces vector memory by a factor of 4 to 32. The `cold` [memory tier](/documentation/ops-configuration/memory-tiers/) reads vectors from memory-mapped files on demand instead of pre-loading them into RAM, so plan more disk per GB of RAM. |

Migrations need more room than normal operation. When you restore a snapshot or use the Migration Tool, the target cluster needs twice the disk space that the source collection uses, and twice the RAM when you use the Migration Tool.

These numbers are estimates. For the full formulas for sparse vectors, payloads, and indexes, see [Capacity Planning](/documentation/capacity-planning/). For ingestion-heavy workloads, it also covers [CPU](/documentation/capacity-planning/#cpu) and [disk speed](/documentation/capacity-planning/#storage-focused-configuration). For an interactive estimate, use the [Sizing Calculator](https://sizing.qdrant.tech/), and for cost, use the [Pricing Calculator](https://cloud.qdrant.io/calculator).

## Creating a Production-Ready Cluster

A production-ready cluster has at least 3 nodes, collections with a replication factor of at least 2, enough shards to grow, a backup schedule, and alerts that reach you.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

To get the **High Availability** setup, check the **High Availability** checkbox when you create the cluster.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

Create the cluster as described in [Create a Cluster](#create-a-cluster), with at least 3 nodes and a default replication factor of 2 or more for new collections: `--nodes 3 --replication-factor 2`.

{{< /tab >}}
{{< /tabs >}}

A cluster without these settings runs with a single replica of each shard, which gets none of the availability guarantees. See [Setting Up a Resilient Qdrant Cluster](/documentation/scaling/resilience/#setting-up-a-resilient-qdrant-cluster).

The [Cloud Production Checklist](/documentation/cloud/production-checklist/) lists every setting with its value, where to set it, and why. For the reasoning behind the checklist, see [Vector Search in Production](/documentation/deploy-and-scale/vector-search-in-production/).

## Deleting a Cluster

{{< tabs >}}
{{< tab label="Cloud Console" >}}

You can delete a Qdrant database cluster from the cluster's detail page.

![Delete Cluster](/documentation/cloud/delete-cluster.png)

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

Delete a cluster with its ID. The command asks for confirmation. Use the `--force` flag to skip it.

```sh
qcloud cluster delete <CLUSTER_ID>
```

{{< /tab >}}
{{< /tabs >}}

## Next Steps

- [Create a Database API key](/documentation/cloud/authentication/) to connect.
- [Scale](/documentation/cloud/cluster-scaling/) the cluster horizontally or vertically.
- [Update](/documentation/cloud/cluster-upgrades/) the cluster when a new Qdrant version is available.
- [Back up](/documentation/cloud/backups/) the cluster on a schedule.
