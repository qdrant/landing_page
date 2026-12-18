---
title: "Qdrant 1.21 - Faster Indexing & Approximate Sparse Search"
draft: false
slug: qdrant-1.21.x
short_description: "Version 1.21 of Qdrant brings faster index builds with PiPNN and approximate sparse search."
description: "Version 1.21 of Qdrant brings faster index builds with PiPNN, an indexing effort setting, approximate sparse search, per-shard rescoring, per-prefetch scores, weighted DBSF, and partial results in batch queries."
preview_image: /blog/qdrant-1.21.x/social_preview.jpg
social_preview_image: /blog/qdrant-1.21.x/social_preview.jpg
date: 2026-12-15T00:00:00-01:00
author: Andrey Vasnetsov
featured: true
tags:
  - vector search
  - indexing
  - sparse vectors
  - hybrid search
---

[**Qdrant 1.21.0 is out!**](https://github.com/qdrant/qdrant/releases/tag/v1.21.0) Let's look at the main features for this version:

**Faster Indexing:** PiPNN, the new default indexing algorithm, builds the HNSW graph 5 to 8 times faster than classic HNSW, with slightly higher recall. A new indexing effort setting lets you trade build speed for search accuracy. Plus, faster indexing for full-text and multi-valued payload fields.

**Approximate Sparse Search:** Cut long sparse queries down to their highest-weight dimensions. In our benchmarks, the slowest queries ran up to 2.6 times faster, while keeping 95% or more of the exact top 10 results.

**Faster Rescoring:** With quantization, new collections now rescore candidates per shard instead of per segment, so searches rescore fewer original vectors.

**Query API Improvements:** Retrieve the score of each prefetch in a hybrid query, weight prefetches in DBSF fusion, and keep the results of a batch when one of its queries fails.

## Faster Indexing with PiPNN

![Section 1](/blog/qdrant-1.21.x/section-1.png)

Approximate dense vector search in Qdrant uses an [HNSW index](/documentation/manage-data/indexing/#vector-index), a graph that links each vector to its nearest neighbors. Building that graph from scratch, after bulk ingestion or when you switch embedding models, change a vector datatype, or add a vector field, is expensive.

Classic HNSW builds the graph by inserting points one at a time, searching the graph built so far for each new point's neighbors. Version 1.21 introduces [PiPNN](/blog/pipnn-faster-index-builds/) (Pick-in-Partitions Nearest Neighbors), a new algorithm that builds the same kind of graph without searching it. PiPNN splits the points into small, overlapping groups, compares all points within each group using fast matrix operations, and keeps the best links of each point.

{{< island path="content/headless/pipnn-faster-index-builds/overview" width="520" ratio="440 / 584" title="PiPNN in three steps: split the points into overlapping groups, compare all pairs inside each group, and keep only the best edges of each point, which joins the groups through the points they share (in red). Positions are illustrative." >}}
![PiPNN in three steps: points split into two overlapping groups, all pairs compared inside a group, and the best edges kept to form one graph.](/blog/pipnn-faster-index-builds/overview.png)
{{< /island >}}

In our [benchmarks](/articles/faster-indexing-at-scale-with-pipnn/), PiPNN built the graph 5 to 8 times faster than classic HNSW, with slightly higher recall and query latency on par or better. And that's just on CPUs: with [GPU indexing](/documentation/ops-configuration/running-with-gpu/), PiPNN builds the graph even faster.

### Choosing the Indexing Algorithm

PiPNN is the default indexing algorithm as of version 1.21. You can switch to classic HNSW by setting [`indexing_algorithm`](/documentation/manage-data/indexing/#indexing-algorithm-and-pipnn) to `hnsw` on a collection or a named vector. With the default value, `auto`, Qdrant uses PiPNN for segments of 30,000 or more points that it builds from scratch, with dense vectors that use Cosine, Dot, or Euclid distance. Everywhere else, it uses classic HNSW.

### Indexing Effort

With both PiPNN and classic HNSW, you can configure how much effort Qdrant puts into building the graph. A higher effort gives more accurate search at the cost of a slower build. You can set [`indexing_effort`](/documentation/manage-data/indexing/#indexing-effort) to `low`, `medium` (the default), `high`, or `xhigh`.

```http
PATCH /collections/{collection_name}
{
  "hnsw_config": {
    "indexing_effort": "high"
  }
}
```

For classic HNSW, `indexing_effort` sets `ef_construct` (64, 100, 200, or 400), so you no longer need to configure `ef_construct` separately.

## More Indexing Speedups

![Section 2](/blog/qdrant-1.21.x/section-2.png)

Besides PiPNN, two more changes in this release speed up indexing: fewer extra graph links for full-text and multi-valued payload fields, and fewer segment rewrites by the merge optimizer.

### Capped Payload Links

To keep [filtered search accurate](/documentation/manage-data/indexing/#filterable-hnsw-index), Qdrant adds extra graph links for frequent values of indexed payload fields. Before version 1.21, for full-text fields and fields with many values per point, building these links could take up to 20 times longer than building the graph itself.

Version 1.21 caps the number of extra links per field, keeping the links of the most selective values. In a benchmark on arXiv abstracts, indexing time dropped from 1,193 to 175 seconds.

In exchange, recall can be lower when you filter on a value that many points share, such as a common word in a full-text field. If you need higher recall for such filters, use [ACORN](/documentation/search/search/#acorn-search-algorithm).

### Balanced Segment Merges

Version 1.21 also improves the [merge optimizer](/documentation/ops-optimization/optimizer/#merge-optimizer), which combines small segments into larger ones to keep the number of segments low. Before version 1.21, it could merge a large segment with a few small ones, rewriting the whole large segment to absorb only a handful of points. Now, the optimizer only merges segments of similar size.

## Approximate Sparse Search

![Section 3](/blog/qdrant-1.21.x/section-3.png)

Besides dense vector search, Qdrant supports [searching with sparse vectors](/documentation/search/text-search/sparse-vector-search/), for example with embeddings from neural sparse models like SPLADE. Most dimensions of a sparse vector are zero. Qdrant uses an inverted index to search sparse vectors. For each dimension, the index keeps a list of the points that have a non-zero value for that dimension. By default, a query reads the list of every dimension it contains, so, unlike dense vector search, sparse vector search is exact. Long queries, such as a whole document used as a query, have to read many lists.

Neural sparse models tend to put most of a vector's weight in a few dimensions. Version 1.21 makes use of that with approximate sparse search, based on a [2024 research paper](https://tuskanny.com/papers/Seismic-SIGIR2024.pdf) on fast sparse retrieval. You can now cut a query down to its highest-weight dimensions and drop the rest. Fewer dimensions mean fewer lists to read and faster search.

{{< island path="content/articles/headless/sparse-query-cutting/query-cutting" ratio="900 / 360" >}}
Diagram of a sparse query with five weighted terms. Keeping only the highest-weight terms means the search reads fewer posting lists.
{{< /island >}}

To use it, set the new [`max_sparse_dims` search parameter](/documentation/search/text-search/sparse-vector-search/#approximate-sparse-search) to the number of dimensions to keep:

```http
POST /collections/{collection_name}/points/query
{
  "query": {
    "indices": [1, 3, 5, 7, 9, 11, 13, 15, ...],
    "values": [0.1, 0.9, 0.3, 0.7, 0.2, 0.8, 0.4, 0.6, ...]
  },
  "using": "text",
  "params": {
    "max_sparse_dims": 128
  },
  "limit": 10
}
```

You set the parameter per search request, so you can use it without reindexing. Without setting `max_sparse_dims`, sparse search stays exact.

In our [benchmarks](/articles/sparse-query-cutting/) on 2 million documents, with long documents as queries, a moderate cut kept 95% or more of the exact top 10 results for each of the four models we tested. At the same time, the slowest queries (p95 and p99) ran 1.4 to 2.6 times faster. In hybrid search, cutting only the sparse side gave the same results.

## Faster Rescoring with Quantization

![Section 4](/blog/qdrant-1.21.x/section-4.png)

With [quantization](/documentation/manage-data/quantization/), Qdrant first searches a compressed copy of the vectors before optionally [rescoring](/documentation/manage-data/quantization/#rescoring) the best candidates with the original vectors for better accuracy. Until version 1.21, rescoring happened per [segment](/documentation/manage-data/storage/): each segment of a shard rescored the full number of candidates, so a shard with many segments rescored many more vectors than needed.

This release switches to rescoring per shard instead of per segment. Each segment returns its best candidates by quantized score, and the rescoring is now done by the shard. That means fewer vectors to rescore and faster searches. The gain is largest when the original vectors are on disk and a shard has many segments.

Rescoring per shard is the default for new collections. Collections created before version 1.21 keep rescoring per segment. You can switch an existing collection to the new default without rebuilding anything, and the change applies to the next search. To switch, set [`rescoring_strategy`](/documentation/manage-data/quantization/#rescoring-strategy) to `auto`:

```http
PATCH /collections/{collection_name}
{
  "rescoring_strategy": "auto"
}
```

Rescoring fewer vectors can cause a drop in recall. If you see that, raise the [`oversampling` search parameter](/documentation/manage-data/quantization/#oversampling) to rescore more candidates.

## Query API Improvements

![Section 5](/blog/qdrant-1.21.x/section-5.png)

Several improvements to the [Query API](/documentation/search/hybrid-queries/) make hybrid and batch queries more flexible: per-prefetch scores in query results, weighted DBSF fusion, and partial results in batch queries.

### Per-Prefetch Scores

In a [hybrid query](/documentation/search/hybrid-queries/#hybrid-search), prefetches retrieve candidates, for example with a dense and a sparse vector, before fusing or rescoring them with the main query. Until version 1.21, the results only contained the final score. If you want to rerank the results yourself, or understand why a point ranks where it does, you often need the individual scores too. As of version 1.21, you can retrieve the individual scores by setting the new `with_prefetch_scores` parameter to `true`:

```http
POST /collections/{collection_name}/points/query
{
  "prefetch": [
    { "query": [0.01, 0.45, 0.67], "using": "dense", "limit": 20 },
    { "query": { "indices": [1, 42], "values": [0.22, 0.8] }, "using": "sparse", "limit": 20 }
  ],
  "query": { "fusion": "rrf" },
  "with_prefetch_scores": true,
  "limit": 10
}
```

Each point in the results then gets a `prefetch` array with the score it had in each prefetch, before fusion, in the same order as the prefetches in the request:

```json
{
  "id": 42,
  "score": 0.8333333,
  "prefetch": [
    { "score": 0.87 },
    { "score": 11.3 }
  ]
}
```

### Weighted DBSF

In hybrid search, [Distribution-Based Score Fusion](/documentation/search/hybrid-queries/#distribution-based-score-fusion-dbsf) (DBSF) normalizes the scores of each prefetch and adds them up. Like RRF, [DBSF now accepts weights](/documentation/search/hybrid-queries/#weighted-dbsf), so you can give one prefetch more influence than another. Pass one weight per prefetch, in prefetch order:

```http
POST /collections/{collection_name}/points/query
{
  "prefetch": [
    // Prefetches here
  ],
  "query": {
    "dbsf": {
      "weights": [0.7, 0.3]
    }
  },
  "limit": 10
}
```

Each point's score is then the weighted sum of its normalized scores. The weights don't need to add up to 1.

### Partial Results in Batch Queries

With the [batch Query API](/documentation/search/search/#batch-search-api), you can send several queries in one request. Until version 1.21, if one of them failed, for example because it referenced a point ID that doesn't exist, the whole batch failed. That's a problem for batch recommendations, where some of the referenced points may have been deleted.

With this release, you can now keep the results of the other queries when one query fails. Set the new [`on_error` parameter](/documentation/search/search/#handle-errors-per-query) to `fail_query`:

```http
POST /collections/{collection_name}/points/query/batch
{
  "searches": [
    { "query": [0.2, 0.1, 0.9, 0.7], "limit": 3 },
    { "query": 99999, "limit": 3 }
  ],
  "on_error": "fail_query"
}
```

## What Else Is New

![Section 6](/blog/qdrant-1.21.x/section-6.png)

Other noteworthy changes since version 1.20.0:

- **Enforce Tenant Filters:** In a [multitenant collection](/documentation/manage-data/multitenancy/#enforce-tenant-filters), a read without a tenant filter can return the points of every tenant. With the new [`require_tenant_filter` strict mode option](/documentation/ops-configuration/administration/#require-a-tenant-filter), Qdrant rejects filter-based reads that don't match on a tenant key.
- **Geo Distance to the Nearest Point:** When a payload field holds several geo points, the [`geo_distance` formula](/documentation/search/search-relevance/#score-boosting) now uses the distance to the nearest one, for example the closest branch of a store chain.
- **Replication Factor Warning:** [Collection info](/documentation/scaling/distributed_deployment/#replication-factor) now warns when a collection's `replication_factor` is higher than the number of nodes, because a node can hold only one replica of a shard.
- **Raise the Open Files Limit:** Set `resource_limits.raise_open_files_limit` to `true` to have Qdrant [raise its open files limit](/documentation/common-errors/#too-many-files-open-os-error-24) at startup. This helps when you can't run `ulimit`, such as in a distroless image.
- **Startup Delay:** The new [`startup_delay_sec` setting](/documentation/ops-configuration/configuration/#configuration-options) makes Qdrant wait before loading any data, so you can inspect the storage of a node that fails on startup.
- **Safer Snapshot Recovery:** When you disable [recovery from URLs](/documentation/snapshots/#recover-from-a-url-or-local-file) with `enable_snapshot_url_recovery: false`, nodes now also download shard snapshots only from the source peer. Shard transfers between peers keep working.
- **Separate JWT Signing Secret:** By default, Qdrant signs [JWTs](/documentation/security/#granular-access-api-keys) with the API key, so rotating the key invalidates every token. With the new [`jwt_secret` setting](/documentation/security/#sign-jwts-with-a-separate-secret), JWTs get a secret of their own.
- **Snapshots in the Background:** Use `wait=false` to [create or delete a snapshot](/documentation/snapshots/#create-snapshot) in the background, avoiding client timeouts on large collections.
- **Limits on Collection Requests:** By default, a single request can now create at most 1,000 [shards](/documentation/scaling/distributed_deployment/#choosing-the-right-number-of-shards), and a collection can have at most 1,000 [named vectors](/documentation/manage-data/collections/#collection-with-multiple-vectors). You can change both limits with the new `storage.limits` settings. Qdrant also rejects [HNSW settings](/documentation/manage-data/indexing/#vector-index) above 2,048 for `m` and `payload_m`, and above 10,000 for `ef_construct`.
- **Finite Vector Values Only:** Qdrant now only accepts finite [vector](/documentation/manage-data/vectors/) values. Writes that contain NaN or infinite values are rejected with an error. This covers dense, sparse, and multivectors.
- **Greek Stemmer Fixes:** This release improves the Greek [`snowball` stemmer](/documentation/manage-data/indexing/#stemmer).

For a full list of all changes in version 1.21, see the [changelog](https://github.com/qdrant/qdrant/releases/tag/v1.21.0).

## Upgrading to Version 1.21

![Section 7](/blog/qdrant-1.21.x/section-7.png)

On Qdrant Cloud, navigate to the Cluster Details screen and select Version 1.21 from the dropdown menu. The upgrade process may take a few moments.

We recommend upgrading versions one by one. Qdrant Cloud does this automatically when you select the target version. If you're self-hosting, upgrade to the latest patch version of each intermediate minor version first, for example, 1.19.x→1.20.x→1.21.0.

Before upgrading, note the following changes:

- **PiPNN by default:** Upgrading doesn't rebuild any indexes. Existing collections switch to PiPNN gradually, as Qdrant rebuilds their segments from scratch. To keep using classic HNSW, set `indexing_algorithm` to `hnsw`.
- **Collections without a main graph:** If you set `m` to 0 to turn off the main HNSW graph, for example for multitenancy, Qdrant may now build one anyway to support a full-text index or another payload index with many values per point. To prevent that, set `enable_hnsw: false` on that field's payload index.
- **Rollback:** You can roll back collections created on version 1.21 only to version 1.20.2 or later. Versions before 1.21 ignore `indexing_effort` and use an `ef_construct` of 100.
- **Nesting limits:** Payloads are limited to 100 nesting levels and prefetches to 64. Qdrant rejects deeper requests.
- **Greek stemmer:** If you use the Greek stemmer, you need to [reindex your data](/documentation/upgrades/#upgrading-to-v121).

Need help with your upgrade? Qdrant's [agentic tools](/documentation/agentic-tools/) can help your AI agent navigate upgrades, troubleshoot configurations, and answer questions about your Qdrant setup, whether you're on Qdrant Cloud or self-hosting.

## Engage

![Section 8](/blog/qdrant-1.21.x/section-8.png)

We would love to hear your thoughts on this release. If you have any questions or feedback, join our [Discord](https://discord.gg/qdrant) or create an issue on [GitHub](https://github.com/qdrant/qdrant/issues).
