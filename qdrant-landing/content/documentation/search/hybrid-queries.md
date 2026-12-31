---
title: Hybrid Queries
short_description: "Combine dense, sparse, multivector, and BM25 queries in Qdrant with hybrid search, weighted RRF tuning, DBSF, and multi-stage rescoring with Formula Query."
description: "Run hybrid queries in Qdrant: fuse dense, sparse, multivector, and BM25 results with RRF or DBSF, layer custom scoring with Formula Query, and pick the right method for your data."
weight: 15
cta: "Run hybrid queries on a free Cloud cluster."
aliases:
  - ../hybrid-queries
  - /documentation/concepts/hybrid-queries/
  - /documentation/hybrid-search/
hideInSidebar: false
---

# Hybrid and Multi-Stage Queries {version="1.10.0"}

You can search the same data in several ways: with dense vectors for semantic search, with sparse vectors from learned models like SPLADE++, and with [BM25 full-text search](/documentation/search/text-search/full-text-search/) on text payload fields that have a [full-text index](/documentation/manage-data/indexing/#full-text-index). Often, the best results come from combining these queries, or from searching in more than one stage, for example, fetching candidates with a fast query and re-scoring them with a more accurate one.

Qdrant supports this through the Query API ([API reference](https://api.qdrant.tech/api-reference/search/query-points)). Its main building block is the `prefetch` parameter, which lets a query run sub-requests. Whenever a query has at least one prefetch, Qdrant:

1. Runs the prefetch queries.
2. Applies the main query to the results of the prefetches.

Additionally, prefetches can have prefetches themselves, so you can have nested prefetches, up to 64 levels deep. Qdrant rejects deeper requests with a 400 error.

<aside role="status">Using <code>offset</code> parameter only affects the main query. This means that the prefetches must have a <code>limit</code> of at least <code>limit + offset</code> of the main query, otherwise you can get an empty result.</aside>

## Hybrid Search

One of the most common problems when you have different representations of the same data is to combine the queried points for each representation into a single result.

For example, in text search, it is often useful to combine dense vectors with [BM25 full-text search](/documentation/search/text-search/full-text-search/) to get the best of both worlds: semantic understanding from dense vectors and precise word matching from BM25.

Qdrant has a few ways of fusing the results from different queries: `rrf` and `dbsf`

{{< island
    path="content/documentation/headless/search/fusion"
    ratio="760 / 566"
    title="Fusing dense and sparse results into a single ranked list with RRF or DBSF."
>}}
![Dense and sparse results for documents A to F, fused into a single list. With RRF, document A ranks first.](/docs/hybrid-fusion.svg)
{{< /island >}}

### Reciprocal Rank Fusion (RRF)

<a href=https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf target="_blank">
RRF</a> considers the positions of results within each query and boosts those that appear closer to the top in multiple sets of results. The score of a document is calculated using its rank in each result set:

$$ score(d\in D) = \sum_{r_d\in R(d)} \frac{1}{k + \frac{r_d + 1}{w_r} - 1} $$

Where:
- $D$ the set of points across all results
- $R(d)$ is the set of rankings for a particular document
- $k$ is a constant (set to 2 by default)
- $r$ is an ordered set of results from one source
- $r_d$ is the rank of document $d$ in ranking $r$
- $w_r$ is the weight of ranking $r$ (set to 1 by default)

_Qdrant uses zero-based rank positions; the top result has $r_d = 0$._

Because $w_r$ defaults to 1, without setting explicit weights, the formula can be simplified to the original RRF function:

$$ score(d\in D) = \sum_{r_d\in R(d)} \frac{1}{k + r_d} $$

This example uses RRF to combine two prefetches, a BM25 text query on the `title` payload field and a dense vector query. In Qdrant v1.20+, [enable BM25 scoring on a full-text index](/documentation/search/text-search/hybrid-search/) for `title`. Qdrant builds the index from the stored text, so you do not need to generate sparse vectors or upload the text again.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rrf/" >}}

You can fuse any combination of queries as prefetches. For example, this query fuses a sparse vector query with a dense vector query:

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rrf-sparse/" >}}

#### Setting RRF Constant k {version="1.16.0"}

To set the constant $k$ in the formula:

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rrf-k/" >}}

#### Weighted RRF {version="1.17.0"}

By default, each query is assigned an equal weight. In reality, one retriever is often stronger than the other for a given workload. For example, a dense retriever may dominate on natural-language queries, while BM25 may win on identifier-heavy ones. Assigning equal weight to both can let the weaker retriever drag down results. To address this, you can assign greater weight to rankers that perform well on your evaluation set.

The `rrf` query allows you to configure relative weights for each of the prefetches. For example, if you have two prefetches and assign a weight of 3.0 to the first and 1.0 to the second, a document ranked third in the first query scores the same as a document ranked first in the second query. In the case of non-overlapping result sets, these weights return three results from the first set for every one result from the second set.

Weights should be provided as an array of numbers, where each weight is applied to the corresponding prefetch in the order they are defined. The number of weights must match the number of prefetches, and each weight must be a finite number. As of 1.21.0, Qdrant rejects NaN and infinite weights with a 400 error. Negative weights are allowed, and they demote the points of a prefetch.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rrf-weights/" >}}

Weights are a configuration choice, not something you can tune arbitrarily. The most reliable way to set them is by testing on your data.

- **With an eval set (queries paired with known-relevant docs):** split your eval queries in two. Try different weights on the first half, then measure on the second half. Measuring on the same queries you tuned on inflates the result. The [Choosing a Fusion Method notebook](https://githubtocolab.com/qdrant/examples/blob/master/fusion-methods/Choosing_a_Fusion_Method.ipynb) provides a reusable `tune_rrf_weights` grid-search helper you can adapt to a train/val split.
- **Without an eval set:** leave weights at the default `(1.0, 1.0)`. Hand-tuned weights without measurement are unlikely to beat the default reliably.

Retune when your retrievers change (new embedding model, new chunking), when your corpus drifts substantially, or on a fixed cadence with a fresh eval sample.

### Distribution-Based Score Fusion (DBSF) {version="1.11.0"}

<a href=https://medium.com/plain-simple-software/distribution-based-score-fusion-dbsf-a-new-approach-to-vector-search-ranking-f87c37488b18 target="_blank">DBSF</a> keeps the raw scores from each query but normalizes their distributions before combining. For each retriever's returned set, it computes the mean $\mu$ and sample standard deviation $\sigma$, then normalizes every score using the 3-sigma extremes as endpoints:

$$ \hat{s} = \frac{s - (\mu - 3\sigma)}{6\sigma} $$

Normalized scores are summed across retrievers. Different score magnitudes no longer matter because each retriever contributes on the same comparable range.

<aside role="status"><code>dbsf</code> is stateless and computes its normalization limits from each query's returned points, not from all the scores it has seen. Scores are <strong>not</strong> clipped to [0, 1]; values outside the 3-sigma range remain outside it after the remap. If all returned scores are identical (or only one point is returned), DBSF emits <code>0.5</code> rather than dividing by zero.</aside>

DBSF is a reasonable choice when you trust your retrievers' raw scores to carry magnitude information. On well-calibrated retrievers DBSF can outperform tuned weighted RRF; on others weighted RRF wins. Neither dominates the other in general, so use your eval set to choose between them. Two caveats apply: the statistics come from the prefetch top-k (a small sample), and a single dominant outlier in that top-k can skew normalization for that query. Increase the prefetch `limit` if you see unstable rankings.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-dbsf/" >}}

#### Weighted DBSF {version="1.21.0"}

To weight prefetches differently, pass `weights` in a `dbsf` query, one non-negative number per prefetch, in prefetch order. Each point's score is the weighted sum of its normalized scores. Weights don't need to sum to 1.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-dbsf-weights/" >}}

Without `weights`, or with all weights set to `1.0`, this is the same as `"fusion": "dbsf"`. A weight of `0` removes a prefetch's influence, though its points can still be returned with score 0. It returns an error when a weight count doesn't match the prefetch count, or there's negative or non-finite weight.

### Choosing a Fusion Method

The following table maps what you have to a fusion method. To tune the fusion parameters and retriever weights against relevance labels, see [How to Tune Hybrid Search in Qdrant](/documentation/search-tuning/how-to-tune-hybrid-search/).

| If you have... | Use |
| --- | --- |
| An eval set (queries with known-relevant docs) to tune on | Weighted RRF, with weights tuned on a train/val split |
| Trust in your retrievers' raw scores and no eval set | DBSF |
| Neither an eval set nor strong score priors | RRF (the safe default) |

For a deeper breakdown of when to prefer each, see the [FAQ on RRF vs. DBSF](/documentation/faq/qdrant-fundamentals/#when-should-i-use-reciprocal-rank-fusion-rrf-vs-distribution-based-score-fusion-dbsf-for-hybrid-search). To layer business logic (recency, popularity, geo) on top of a fused result, see [Custom scoring with a formula query](#custom-scoring-with-a-formula-query).

<aside role="status">A common request is "alpha-weighted linear combination of dense and BM25 scores." This is unreliable without first normalizing the scores: dense (cosine, bounded) and BM25 (unbounded) scores live on different scales that also shift per query, so a fixed alpha over raw scores tends to be dominated by whichever retriever has larger raw magnitudes on a given query. RRF sidesteps this by using ranks. DBSF sidesteps it by normalizing distributions.</aside>


## Multi-Stage Queries

In general, larger vector representations give more accurate search results, but makes them more expensive to compute.

Splitting the search into two stages is a known technique to mitigate this effect:

- First, use a smaller and cheaper representation to get a large list of candidates.
- Then, re-score the candidates using the larger and more accurate representation.

There are a few ways to build search architectures around this idea:

- The quantized vectors as a first stage, and the full-precision vectors as a second stage.
- Leverage Matryoshka Representation Learning (<a href=https://arxiv.org/abs/2205.13147 target="_blank">MRL</a>) to generate candidate vectors with a shorter vector, and then refine them with a longer one.
- Use regular dense vectors to pre-fetch the candidates, and then re-score them with a multi-vector model like <a href=https://arxiv.org/abs/2112.01488 target="_blank">ColBERT</a>.

To get the best of all worlds, Qdrant has a convenient interface to perform the queries in stages,
such that the coarse results are fetched first, and then they are refined later with larger vectors.

<aside role="status">On dedicated clusters, disable the HNSW index for vectors used only for rescoring by setting <code>m=0</code> in the vector's HNSW configuration. Rescoring does not use the HNSW index, so disabling it will free up memory.</aside>

### Re-Scoring Examples

#### Re-Score with the Full Vector

Fetch 1000 results using a shorter MRL byte vector, then re-score them using the full vector and get the top 10.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rescoring/" >}}

#### Re-Score with a Multi-Vector

Fetch 100 results using the default vector, then re-score them using a multi-vector to get the top 10.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rescoring-multivector/" >}}

#### Combine Re-Scoring Stages

You can combine the previous techniques in a single query:

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rescoring-multistage/" >}}

#### Re-Score BM25 Results with a Dense Vector

Fetch 100 results with a [BM25 text query](/documentation/search/text-search/full-text-search/) on the `title` payload field, then re-score them using a dense vector to get the top 10.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rescoring-text-prefetch/" >}}

#### Re-Score with BM25

Fetch 100 results using a dense vector, then re-score them with a BM25 text query on the `title` payload field to get the top 10. Candidates that contain none of the query terms are dropped, so the result can contain fewer points than the `limit`.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-rescoring-text/" >}}

### Custom Scoring with a Formula Query {version="1.14.0"}

A formula query lets you compose a final score from prefetch scores (`$score`), payload fields, and built-in helpers like exponential or Gaussian decay. The typical pattern is to fuse retrievers with RRF or DBSF in a prefetch, then wrap that prefetch in a formula query that layers ranking logic on top: recency decay, popularity boosts, geo decay, or category-conditional multipliers.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-formula-decay/" >}}

<aside role="status">Calibrate the decay weight against the scale of your fused <code>$score</code>. RRF scores are small (sums of <code>1/(k+rank)</code> terms), while decay functions return values in <code>[0, 1]</code>, so an unweighted decay term will dominate the fused score unless you multiply it by a smaller coefficient. Wrap the decay in a multiplication expression with a coefficient tuned to your workload.</aside>

The [Choosing a Fusion Method notebook](https://githubtocolab.com/qdrant/examples/blob/master/fusion-methods/Choosing_a_Fusion_Method.ipynb) shows this pattern end-to-end with exponential decay on a `published_at` payload field. For full formula query and decay function syntax, see the [Search Relevance reference](/documentation/search/search-relevance/).

As of 1.21.0, a formula can be nested at most 64 levels deep. Qdrant rejects deeper formulas with a 400 error.

### Sort Results by a Payload Field

The Query API accepts `order_by` as the main query. Each query runs on the results of its prefetches, so you can rank by relevance first and then sort the candidates by a payload field, for example price. Run the vector search with a filter in the prefetch, then order the candidates by price in the main query.

{{< code-snippet path="/documentation/headless/snippets/query-points/hybrid-order-by/" >}}

Two details shape the result:

- `order_by` sorts only the prefetched candidates. The prefetch `limit` sets how many points compete for the top spots, so the main query returns the cheapest 10 of the 100 candidates, not the cheapest 10 in the collection.
- The field needs a payload index that supports range conditions, such as `float` or `integer`. Without one, the request fails with `No range index for 'order_by' key`. See [Order Points by Payload Key](/documentation/manage-data/points/#order-points-by-payload-key).

A [formula query](#custom-scoring-with-a-formula-query) gives the same order. A formula reads a payload key as a number and ranks the highest score first, so `{"mult": [-1, "price"]}` puts the cheapest candidates first. Unlike `order_by`, a formula also runs on a field with no payload index, so you can sort by a numeric field before you add an index.

### Fusion in Distributed Collections

The previous example puts the fusion inside a prefetch. In a multi-shard collection, a fusion merges results across all shards only when it is the main query, held in the top-level `query` field with the retrievers as its prefetches, as in the [RRF](#reciprocal-rank-fusion-rrf) and [DBSF](#distribution-based-score-fusion-dbsf) examples. When it instead sits inside a prefetch, each shard computes the fusion on its local results, so the fused ranking is per shard rather than global.

To fuse across shards, make the fusion the main query. A main query is a single operation, so it cannot be both a fusion and a formula. To keep a formula rescore over fused results, use a single shard.

## Return Prefetch Scores {products="clusters[1.21.0],!serverless"}

By default, Qdrant returns only the final score after fusion or rescoring. To also get individual prefetch scores for debugging or reranking, set `with_prefetch_scores` to `true`.

{{< code-snippet path="/documentation/headless/snippets/query-points/with-prefetch-scores/" >}}

Each returned point gets a `prefetch` array that mirrors the prefetches of the request: `prefetch[i]` in the response belongs to `prefetch[i]` in the request, at every nesting level.

```json
{
  "result": {
    "points": [
      {
        "id": 1,
        "score": 0.6667,
        "prefetch": [
          { "score": 11.3 },
          { "score": 0.88 }
        ]
      },
      {
        "id": 2,
        "score": 0.25,
        "prefetch": [
          null,
          { "score": 0.71 }
        ]
      }
    ]
  },
  "status": "ok",
  "time": 0.002
}
```

Each element of `prefetch` has:

- `score`: the score of the point in that prefetch, before the parent query fused or rescored it. For [DBSF](#distribution-based-score-fusion-dbsf), this is the raw score, before normalization.
- `prefetch`: the results of the inner prefetches of that prefetch, in the same order. Qdrant leaves it out for prefetches without inner prefetches.

Qdrant doesn't compute missing prefetch scores:

- If a prefetch doesn't return a point, its entry is `null`.
- If a prefetch returns a point without a score (no `query`, `order_by`, or `sample`), its entry contains `"score": null`.

In gRPC, these cases correspond to an unset `kind` and `kind: unscored`, respectively.

Queries without prefetches omit the `prefetch` field.

`with_prefetch_scores` is supported by `/points/query` and `/points/query/batch`, but not `/points/query/groups`. During rolling upgrades, points from older nodes may have `null` entries for nested prefetches.

## Grouping {version="1.11.0"}

It is possible to group results by a certain field. This is useful when you have multiple points for the same item, and you want to avoid redundancy of the same item in the results.

REST API ([Schema](https://api.qdrant.tech/master/api-reference/search/query-points-groups)):

{{< code-snippet path="/documentation/headless/snippets/query-groups/basic/" >}}

For more information on the `grouping` capabilities refer to the reference documentation for search with [grouping](/documentation/search/search/#search-groups) and [lookup](/documentation/search/search/#lookup-in-groups).

**See also:** the [Multi-Representation Search](/documentation/tutorials-search-engineering/multi-representation-search/) tutorial for a worked end-to-end example of grouping in a hybrid retrieval pipeline, and the [Hybrid Search with Reranking](/documentation/tutorials-basics/reranking-hybrid-search/) tutorial for dense and BM25 retrieval reranked with a late interaction model.
