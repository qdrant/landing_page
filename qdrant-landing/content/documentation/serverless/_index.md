---
title: Serverless
short_description: "Run vector search on Qdrant Serverless with no nodes to provision, no capacity to plan, and no index parameters to tune."
description: "Qdrant Serverless offers cloud-based vector search that scales with demand. Learn what the platform manages, what you decide, and how Serverless compares with a dedicated cluster."
weight: 270
partition: deploy
---

<aside role="status">Qdrant Serverless is in beta. We'd love to hear your <a href="https://qdrant.to/discord">feedback</a>.</aside>

# Qdrant Serverless

Qdrant Serverless is vector search with no nodes to provision, no capacity to plan, and no index parameters to tune. You choose a precision tier for each vector. Qdrant handles quantization and HNSW tuning, and scales capacity with demand. Your data lives in object storage, which is cheaper than the dedicated disks of a cluster.

Serverless has the same retrieval features as a dedicated cluster: dense and sparse vectors, multivectors, payload filtering, and hybrid queries.

## When to Use Serverless

Serverless fits workloads where data size and traffic are hard to predict, or vary widely from one part of the workload to another. The platform scales capacity up and down with demand, so you don't size for the peak and then carry that capacity through quiet periods.

- **Large multitenant applications.** Many tenants, each with different data sizes and traffic patterns, are hard to size on a fixed cluster. On Serverless, small and large tenants share a space without per-tenant capacity planning. There's no practical limit on the number of collections in a space, so [use one collection per tenant](/documentation/manage-data/multitenancy/#multitenancy-on-serverless).
- **Low or uneven search traffic.** Workloads with low query volume, or traffic that arrives in bursts, don't need a cluster sized for the busiest hour. Capacity follows the traffic as it rises and falls.
- **Constantly changing data volumes.** When the amount of data grows and shrinks all the time, you don't resize nodes or plan storage ahead. The platform adjusts quantization, indexing, and memory tiering as your collections change.

Use a dedicated cluster instead for larger single-tenant workloads, especially where low latency is critical. A dedicated cluster is also the choice when you need:

- A choice of cloud provider (AWS, GCP, or Azure), for example for compliance, instead of only a region
- Fine control over index and quantization settings
- Update or delete by filter
- Audit logging, private links, or encryption with customer-managed keys

For all differences, see [Limitations and Differences](#limitations-and-differences). For a side-by-side comparison, see [Dedicated Clusters or Serverless](/documentation/managed-cloud/#dedicated-clusters-or-serverless).

## How Serverless Works

Serverless is built on an [architecture](/documentation/serverless/architecture/) that separates storage from compute. Your collections live in object storage, not on the disks of a fixed set of nodes. Search workers hold no data of their own: they load a collection into memory and a local disk cache when it's queried, and release it again when it goes idle. Writes, indexing, and search run as separate services, so heavy writes don't take capacity from searches, and each part scales on its own.

This design is what lets you pay for the storage you use and the requests you send, instead of for provisioned capacity. It also explains the [delayed update visibility](#delayed-update-visibility) and the slower first query on a collection that hasn't been used recently.

## Who Manages What

On Serverless, Qdrant manages the index and the infrastructure. You manage your spaces, collections, and schema:

| Area | Owner |
|---|---|
| Quantization and memory tiering | Qdrant |
| HNSW index parameters | Qdrant |
| Optimizer scheduling and segment layout | Qdrant |
| Scaling, up and down | Qdrant |
| Sharding and replication | Qdrant |
| Spaces and collections | You |
| Vector schema of each collection | You |
| Precision tier of each vector | You |
| Payload indexes | You |

## Qdrant Serverless Concepts

### Spaces

The central concept in Qdrant Serverless is the ***space***, the serverless equivalent of a cluster. A space is the container of your collections. It's the unit you secure, monitor, and back up. You can access the collections in a space with an API key.

Each space has:

- A unique name
- An endpoint
- One or more API keys
- A set of collections

You can create multiple spaces to logically separate sets of collections. You can use spaces to logically separate use cases, applications, or deployment environments.

### Precision Tiers

Instead of configuring index parameters and quantization directly, Serverless replaces that with one setting per vector: the precision tier. Each precision tier corresponds to a datatype, quantization method and memory tier configuration.

These tiers are available:

- Full
- High (default)
- Medium
- Low

A lower tier is cheaper and uses less memory, at some loss of recall. For what each tier keeps in memory and what that means for cost, see [Precision Tiers, Cost, and Memory](/documentation/serverless/architecture/#precision-tiers-cost-and-memory). We do not publish the exact configuration for each tier. To choose a precision tier, benchmark against your data, and pick the lowest tier that gives you the recall you need.

{{< island
    path="content/documentation/headless/serverless-architecture/precision-tiers"
    ratio="960 / 349"
    title="Move the slider to compare the cost and recall of each precision tier."
>}}
![A slider with the four precision tiers, from Low on the left to Full on the right, set to High, the default. Under it, a cost bar and a recall bar, not to scale. Lower tiers have a shorter cost bar and a shorter recall bar.](/documentation/serverless/architecture-precision-tiers.svg)
{{< /island >}}

## Limitations and Differences

Serverless exposes a smaller surface than a dedicated cluster. Some features aren't supported. Other differences are the trade you're making: the platform can only take capacity, tuning, and scaling off your hands by owning them outright.

To move collections from a dedicated cluster to Serverless, see [Migrate to Serverless](/documentation/serverless/migrate/).

### Not Supported

**Changing a collection after creation.** You can't add or remove a named vector, add a payload index, or change vector parameters. Declare the full schema when you create the collection.

To change a schema, create a new collection with the configuration you want, upload your points again, then delete the old collection. This mainly affects embedding model migration: plan to upload your points again instead of adding a new vector in place.

**Other features.** Snapshots, backups, collection aliases, private links, data encryption with customer-managed keys, and audit logging aren't supported.

### Differences by Design

- **No cluster management.** There are no nodes, shards, or replicas to operate, and no version to pin or upgrade.
- **Updates by ID only.** Upserts and deletes take point IDs. Update by filter and delete by filter are rejected, which keeps writes cheap and independent of search.
- **No exact search or unindexed filters.** Searches with `exact` set and filters on fields without a payload index are rejected, which keeps searches fast. Declare a payload index for each field you filter by when you create the collection. See [Exact Search and Unindexed Filters](/documentation/interfaces/#exact-search-and-unindexed-filters).
- **Stricter quotas.** Serverless limits spaces per account, collections per space, storage per collection, and request sizes. See [Quotas and Limits](/documentation/serverless/quotas-and-limits/).

#### Delayed Update Visibility

Serverless [separates the write path from the read path](/documentation/serverless/architecture/). An update is recorded in object storage, applied to the collection in the background, and picked up by search workers on their next check, every few seconds. With `wait=false`, a point isn't searchable the moment the update call returns.

- Setting `wait=true` makes the call return only after the update is applied and the search workers have loaded it, so the point is searchable when the call returns. The client libraries don't all default to the same `wait` value. See [Updates](/documentation/interfaces/#updates) in API & SDKs.
- Under a heavy write load, Serverless defers new points until they're indexed. Deferred points aren't searchable yet, and an updated point keeps returning its previous version until the new one is indexed. With `wait=true`, a write that adds deferred points doesn't complete: the call waits, then returns the status `wait_timeout`, or a timeout error if the request doesn't set `timeout`. The write is stored either way.
- The point count reflects the last applied write. On a new collection it's absent until the updater has written statistics; a missing or stale count is normal.

Write your application so it tolerates this delay. Reading a point back immediately after writing it and treating a miss as an error will produce false failures.

For a side-by-side comparison of Serverless and dedicated clusters, see [Dedicated Clusters or Serverless](/documentation/managed-cloud/#dedicated-clusters-or-serverless).
