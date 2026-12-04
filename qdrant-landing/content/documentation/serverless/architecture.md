---
title: Serverless Architecture
short_description: "How Qdrant Serverless stores collections in object storage, and runs writes, indexing, and search as separate services."
description: "Learn how Qdrant Serverless works: collections in object storage, separate services for writes, indexing, and search, and search workers that load collections on demand. See what that means for update visibility, first-query latency, precision tiers, and what you pay for."
weight: 5
---

# Serverless Architecture

Qdrant Serverless is built on an architecture that separates storage from compute. Your collections live in object storage. Writes, indexing, and search run as separate services that read from and write to that storage, and each one scales on its own. No node holds your data permanently, so there's no cluster to size.

This page explains how the parts work together, and what that means for your application: when a write becomes searchable, why the first query on an idle collection is slower, what a precision tier changes, and what you pay for.

{{< island
    path="content/documentation/headless/serverless-architecture/overview"
    ratio="960 / 588"
    title="Qdrant Serverless architecture"
>}}
![The application sends requests to the API. The API records writes in a write-ahead log (WAL), and the updater applies them from the WAL to the collection in object storage; the indexer builds indexes for new segments. The API routes queries to search workers, which load collection data from object storage into memory and a local disk cache.](/documentation/serverless/architecture-overview.svg)
{{< /island >}}

## Storage

Serverless persists each collection's segments and their indexes in object storage. The object storage is in the same region as the space.

Because the data lives in object storage instead of on the disks of a set of nodes, compute doesn't have to be sized for the data you store, and object storage is cheaper than the dedicated disks of a cluster. Search workers load a collection only while it's in use, and a collection that isn't being searched takes no search capacity.

## Writes

Upserts and deletes take a path that's separate from search. They accept a [`wait` parameter](/documentation/manage-data/points/#awaiting-result) that decides at which step the call returns. With `wait=false`, a write goes through these steps:

1. The API receives the write and records it in a write-ahead log (WAL), together with other writes to the same collection that arrive at the same moment. The API responds only after the write is recorded.
1. The updater applies the writes from the WAL to the collection's segments in object storage.
1. New points go into a segment without a vector index. Once enough new points have built up, the indexer builds the HNSW index and quantized vectors for them, and writes the indexed segment to object storage.
1. Search workers that hold the collection check object storage for changes regularly, and load new and indexed data.

{{< island
    path="content/documentation/headless/serverless-architecture/request-flows"
    ratio="1092 / 408"
    title="Step through a write with `wait=false`, a write with `wait=true`, background indexing, and a query on a warm and on a cold collection."
>}}
![A sequence diagram of a write with wait=false between the client, the API, the write-ahead log (WAL), a search worker, object storage, the updater, and the indexer. The client sends an upsert. The API records the write in the WAL, notifies the updater, and acknowledges the write to the client. The updater then applies the write from the WAL to object storage, and search workers load the change.](/documentation/serverless/architecture-request-flows.svg)
{{< /island >}}

Applying writes and building indexes doesn't run on the search workers. Because writes take a separate path from search, they behave differently than on a dedicated cluster:

- **A write isn't searchable the moment it's stored.** With `wait=false`, the call returns once the write is stored. The points become searchable after the updater has applied it and the search workers have loaded the change. With `wait=true`, the call returns only after both have happened.
- **Points can wait for the indexer.** Under a heavy write load, Serverless defers new points until they're indexed, so searches don't scan large segments without an index. Deferred points become searchable once the indexer has indexed them.
- **Writes address points by ID.** Update by filter and delete by filter would make the write path search the collection first. Serverless rejects them, which keeps writes independent of search.

For how to handle this in your application, see [Delayed Update Visibility](/documentation/serverless/#delayed-update-visibility).

## Searches

Search workers handle queries. While a collection is in use, it's loaded on one or more search workers, and the API routes each query on it to one of those workers. When those workers get busy, the collection is also loaded onto another worker, and when traffic drops, it's released again.

Search workers run the same engine as Qdrant: the same segments, HNSW index, quantization, and query execution. A worker holds no data of its own. It loads a collection from object storage into memory and a local disk cache, and keeps in memory only what queries need, such as the quantized vectors, the HNSW graph, and the payload indexes that filters use. Below the Full precision tier, the vectors themselves stay on disk until a query needs them, for example to rescore candidates.

### Warm and Cold Collections

A collection can be warm or cold. A collection that a search worker has loaded is warm. Queries on it are served from the worker's memory and disk cache.

A collection that hasn't been queried for a while is released from the cache and becomes cold. The next query on it loads the collection from object storage first, so it takes noticeably longer than the queries that follow. After that, the collection is warm again. Only queries keep a collection warm. Writes don't, so a collection that receives writes but no queries still becomes cold.

This matters most in the workloads Serverless fits best. In a multitenant application with one collection per tenant, a tenant that has been quiet pays this cost on its first query when it comes back. To account for this:

- Expect the first query after an idle period to be slower, and set client timeouts with that in mind.
- Don't treat a slow first query as an error.
- If every query needs consistently low latency, consider using a [dedicated cluster](/documentation/managed-cloud/#dedicated-clusters-or-serverless) instead.

A cold query also reads from object storage instead of from the cache. The two kinds of read are metered separately. See [What You Pay For](#what-you-pay-for).

## Precision Tiers, Cost, and Memory

The [precision tier](/documentation/serverless/#precision-tiers) of a dense vector decides how it's stored, and what a search worker keeps in memory:

- **Full** keeps the vectors in memory, with no quantized copy. Searches compare against the vectors directly.
- **High**, **Medium**, and **Low** keep a quantized copy of the vectors in memory, smaller with each tier, and the vectors themselves on disk. Searches run on the quantized copy, and the best candidates are rescored with the vectors from disk.

{{< island
    path="content/documentation/headless/serverless-architecture/precision-tiers"
    ratio="960 / 349"
    title="Move the slider to compare the cost and recall of each precision tier."
>}}
![A slider with the four precision tiers, from Low on the left to Full on the right, set to High, the default. Under it, a cost bar and a recall bar, not to scale. Lower tiers have a shorter cost bar and a shorter recall bar.](/documentation/serverless/architecture-precision-tiers.svg)
{{< /island >}}

A lower tier is cheaper, at some loss of recall. Serverless bills [stored data and writes](#what-you-pay-for) partly by size, and a lower tier stores and indexes fewer bytes for each vector. It also uses less memory. The HNSW graph stays in memory for every tier. Multivectors are searched without an HNSW graph, and their vectors stay on disk whatever the tier. Sparse vectors stay on disk for every tier too. For a sparse vector, the tier sets the precision of its stored values: a lower tier stores them in fewer bytes, at some loss of accuracy.

To choose a tier, benchmark against your own data, and pick the lowest tier that gives you the recall you need.

## Scale and Multitenancy

There are no nodes, shards, or replicas to plan. Collections are the unit that Serverless stores, loads, and releases, so a space can hold many collections, and only the ones being searched use compute. There's no practical limit on the number of collections in a space, which is why the recommended pattern is [one collection per tenant](/documentation/manage-data/multitenancy/#multitenancy-on-serverless).

## What You Pay For

Because compute follows usage, Serverless bills for what you use:

- Searches, by the bytes each query reads and the bytes it returns
- Writes, by the bytes written and indexed, and the number of requests
- Stored data

For an overview of Qdrant Cloud plans and tiers, see the [Pricing page](/pricing/).

A search on a warm collection reads from the search worker's cache. A search on a cold collection, or one that needs data the worker hasn't cached, reads from object storage. The two kinds of read are metered separately, and each has its own price.

To see what a single request used, check the `usage.hardware` field of the response. Every read and query response reports the bytes read from the cache, in `remote_io_cached_read`, and from object storage, in `remote_io_non_cached_read`. Write responses report the bytes written and indexed, in `updated_bytes` and `updated_indexed_bytes`. Queries that use inference also report the model tokens they used. The response doesn't include the bytes it returns, and it reports bytes, not what they cost.

To track usage over time, use the space's [Prometheus metrics](/documentation/serverless/monitoring/#collect-metrics-externally), which include every billed counter for each collection. The [Max Monthly Spend](/documentation/serverless/spaces/#max-monthly-spend-for-searches-and-writes) section of the space's configuration shows what searches and writes have cost so far this month.

There are no nodes to pay for, so a space without traffic costs only its storage. To cap what searches and writes cost in a month, [set a spend limit](/documentation/serverless/spaces/#max-monthly-spend-for-searches-and-writes) on the space.
