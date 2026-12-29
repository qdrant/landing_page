---
title: Search
short_description: "Run similarity search in Qdrant to find points whose vectors are nearest to a query in the configured vector space."
description: "Run similarity search in Qdrant to retrieve nearest-neighbor points for text, image, and multimodal queries using configurable distance metrics and HNSW."
weight: 5
cta: "Run your first similarity search. Free, no infrastructure needed."
aliases:
  - ../search
  - /documentation/concepts/search/
---

# Similarity Search

Searching for the nearest vectors is at the core of many representational learning applications.
Modern neural networks are trained to transform objects into vectors so that objects close in the real world appear close in vector space.
It could be, for example, texts with similar meanings, visually similar pictures, or songs of the same genre.

{{< figure src="/docs/encoders.png" caption="This is how vector similarity works" width="70%" >}}

## Query API {version="1.10.0"}

Qdrant provides a single interface for all kinds of search and exploration requests - the `Query API`.
Here is a reference list of what kind of queries you can perform with the `Query API` in Qdrant:

Depending on the `query` parameter, Qdrant might prefer different strategies for the search.

|  | |
| --- | --- |
| Nearest Neighbors Search | Vector Similarity Search, also known as k-NN |
| Search By Id | Search by an already stored vector - skip embedding model inference |
| [Full-Text Search](/documentation/search/text-search/full-text-search/) | Rank points by BM25 relevance of a text field to a query |
| [Recommendations](/documentation/search/explore/#recommendation-api) | Provide positive and negative examples |
| [Discovery Search](/documentation/search/explore/#discovery-api) | Guide the search using context as a one-shot training set |
| [Scroll](/documentation/manage-data/points/#scroll-points) | Get all points with optional filtering |
| [Grouping](/documentation/search/search/#grouping-api) | Group results by a certain field |
| [Order By](/documentation/manage-data/points/#order-points-by-payload-key) | Order points by payload key |
| [Hybrid Search](/documentation/search/hybrid-queries/#hybrid-search) | Combine multiple queries to get better results |
| [Multi-Stage Search](/documentation/search/hybrid-queries/#multi-stage-queries) | Optimize performance for large embeddings |
| [Score Boosting](/documentation/search/search-relevance/#score-boosting) | Rescore results with a custom formula based on scores and payload values |
| [Maximal Marginal Relevance](/documentation/search/search-relevance/#maximal-marginal-relevance-mmr) | Improve the diversity of results |
| [Relevance Feedback](/documentation/search/search-relevance/#relevance-feedback) | Rescore results using feedback from a model on their relevance to the query |
| [Random Sampling](#random-sampling) | Get random points from the collection |

**Nearest Neighbors Search**

{{< code-snippet path="/documentation/headless/snippets/query-points/simple-dense/" >}}

**Search By Id**

{{< code-snippet path="/documentation/headless/snippets/query-points/by-existing-id/" >}}

**Full-Text Search**

{{< code-snippet path="/documentation/headless/snippets/text-search/query-title-bm25/" >}}

## Metrics

There are many ways to estimate the similarity of vectors with each other.
In Qdrant terms, these ways are called metrics.
The choice of metric depends on the vectors obtained and, in particular, on the neural network encoder training method.

Qdrant supports these most popular types of metrics:

* Dot product: `Dot` - <https://en.wikipedia.org/wiki/Dot_product>
* Cosine similarity: `Cosine`  - <https://en.wikipedia.org/wiki/Cosine_similarity>
* Euclidean distance: `Euclid` - <https://en.wikipedia.org/wiki/Euclidean_distance>
* Manhattan distance: `Manhattan`*- <https://en.wikipedia.org/wiki/Taxicab_geometry> <i><sup>*Available as of v1.7</sup></i>

The most typical metric used in similarity learning models is the cosine metric.

![Embeddings](/docs/cos.png)

Qdrant counts this metric in 2 steps, due to which a higher search speed is achieved.
The first step is to normalize the vector when adding it to the collection.
It happens only once for each vector.

The second step is the comparison of vectors.
In this case, it becomes equivalent to dot production - a very fast operation due to SIMD.

Depending on the query configuration, Qdrant might prefer different strategies for the search.
Read more about it in the [query planning](#query-planning) section.

## Search API

Let's look at an example of a search query.

REST API - API Schema definition is available [here](https://api.qdrant.tech/api-reference/search/query-points)

{{< code-snippet path="/documentation/headless/snippets/query-points/basic-with-filter-and-params/" >}}

In this example, we are looking for vectors similar to vector `[0.2, 0.1, 0.9, 0.7]`.
Parameter `limit` (or its alias - `top`) specifies the amount of most similar results we would like to retrieve.

### Search Parameters

Use the `params` object to override query defaults. It accepts the following parameters.

#### `hnsw_ef` {products="!serverless"}

The number of candidates that Qdrant evaluates while searching the HNSW graph. [A higher value can improve recall](/documentation/search-tuning/candidate-depth/#raise-hnsw_ef-only-when-recall-is-still-climbing), but increases latency. Defaults to the collection's `ef_construct` value.

#### `exact`

If set to `true`, Qdrant performs a full scan instead of an approximate search (ANN). Results are exact, but the search may run for a long time. Cannot be combined with [`max_sparse_dims`](#max_sparse_dims).

On Serverless, you can only use `exact` on a dense vector when rescoring prefetch results.

#### `indexed_only` {products="!serverless"}

If set to `true`, Qdrant skips segments that don't have a vector index yet. This minimizes the impact on search performance while the collection is being updated. Results may be partial if the collection isn't fully indexed, so only use this option if eventual consistency is acceptable for your use case.

#### `quantization` {products="!serverless"}

Parameters related to quantization. See [Searching with Quantization](/documentation/manage-data/quantization/#searching-with-quantization).

#### `acorn` {products="clusters[1.16.0],!serverless"}

Parameters related to the [ACORN search algorithm](#acorn-search-algorithm).

#### `max_sparse_dims` {version="1.21.0"}

Keeps only the given number of the largest-weight non-zero dimensions of a sparse query, which makes the search approximate. Unset by default, so sparse search is exact unless you set it. See [Approximate Sparse Search](/documentation/search/text-search/sparse-vector-search/#approximate-sparse-search).

#### `idf` {version="1.19.0"}

Limits the data used to compute statistics for BM25 text queries and sparse vector IDF to the points that match a filter. Defaults to `global`, which uses the whole shard. See [Per-Tenant Scoring Statistics](/documentation/manage-data/multitenancy/#per-tenant-scoring-statistics).

### Search Results and Vector Types

Since the `filter` parameter is specified, the search is performed only among those points that satisfy the filter condition.
See details of possible filters and their work in the [filtering](/documentation/search/filtering/) section.

<aside role="status">
For performant filtering, create <a href="/documentation/manage-data/indexing/#payload-index">payload indexes</a> for the fields you plan to filter on. For best results, create payload indexes before ingesting data. Refer to <a href="/documentation/manage-data/indexing/#create-a-payload-index">Create a Payload Index</a> for more information.
</aside>

Example result of this API would be

```json
{
  "result": [
    { "id": 10, "score": 0.81 },
    { "id": 14, "score": 0.75 },
    { "id": 11, "score": 0.73 }
  ],
  "status": "ok",
  "time": 0.001
}
```

The `result` contains ordered by `score` list of found point ids.

Note that payload and vector data is missing in these results by default.
See [payload and vector in the result](#payload-and-vector-in-the-result) on how
to include it.

If the collection was created with multiple vectors, the name of the vector to use for searching should be provided:

{{< code-snippet path="/documentation/headless/snippets/query-points/named-vector/" >}}

Search is processing only among vectors with the same name.

If the collection was created with sparse vectors, the name of the sparse vector to use for searching should be provided:

You can still use payload filtering and other features of the search API with sparse vectors.

There are however important differences between dense and sparse vector search:

| Index| Sparse Query | Dense Query |
| --- | --- | --- |
| Scoring Metric | Default is `Dot product`, no need to specify it | `Distance` has supported metrics e.g. Dot, Cosine |
| Search Type | Always exact in Qdrant | HNSW is an approximate NN |
| Return Behaviour | Returns only vectors with non-zero values in the same indices as the query vector | Returns `limit` vectors |

In general, the speed of the search is proportional to the number of non-zero values in the query vector.

{{< code-snippet path="/documentation/headless/snippets/query-points/sparse-vectors/" >}}

### Filtering Results by Score

In addition to payload filtering, it might be useful to filter out results with a low similarity score.
For example, if you know the minimal acceptance score for your model and do not want any results which are less similar than the threshold.
In this case, you can use `score_threshold` parameter of the search query.
It will exclude all results with a score worse than the given.

<aside role="status">This parameter may exclude lower or higher scores depending on the used metric. For example, higher scores of Euclidean metric are considered more distant and, therefore, will be excluded.</aside>

### Payload and Vector in the Result

By default, retrieval methods do not return any stored information such as
payload and vectors. Additional parameters `with_vectors` and `with_payload`
alter this behavior.

Example:

{{< code-snippet path="/documentation/headless/snippets/query-points/with-payload-and-vectors/" >}}

You can use `with_payload` to scope to or filter a specific payload subset.
You can even specify an array of items to include, such as `city`,
`village`, and `town`:

{{< code-snippet path="/documentation/headless/snippets/query-points/with-payload-fields/" >}}

Or use `include` or `exclude` explicitly. For example, to exclude `city`:

{{< code-snippet path="/documentation/headless/snippets/query-points/exclude-fields/" >}}

It is possible to target nested fields using a dot notation:
* `payload.nested_field` - for a nested field
* `payload.nested_array[].sub_field` - for projecting nested fields within an array

Accessing array elements by index is currently not supported.

For [hybrid and multi-stage queries](/documentation/search/hybrid-queries/), `with_prefetch_scores` also returns the score of each point in every prefetch. Serverless doesn't support this option. Refer to [Return Prefetch Scores](/documentation/search/hybrid-queries/#return-prefetch-scores).

### ACORN Search Algorithm {products="clusters[1.16.0],!serverless"}

For filtered vector search, you are recommended to create a [payload index](/documentation/manage-data/indexing/#payload-index) for the fields you want to filter by.
During the search, Qdrant will use a combined [filterable index](/documentation/manage-data/indexing/#filterable-hnsw-index).
However, when combining multiple strict payload filters, this mechanism might not provide sufficient accuracy.
In such cases, you can use the ACORN search algorithm.

It is an extension to the regular HNSW search algorithm, based on the ACORN-1 algorithm described in the paper [ACORN: Performant and Predicate-Agnostic Search Over Vector Embeddings and Structured Data](https://arxiv.org/abs/2403.04871).
During graph traversal, it explores not just direct neighbors (first hop), but also neighbors of neighbors (second hop) when direct neighbors are filtered out.
This improves search accuracy at the cost of performance.

{{< island
    path="content/documentation/headless/search/acorn"
    width="620" ratio="6 / 5"
    title="Filtered search in an HNSW graph, without and with ACORN."
>}}
![Filtering and the HNSW graph without ACORN (left) and with ACORN (right)](/blog/qdrant-1.16.x/hnsw-acorn.png)
{{< /island >}}

Enable it as follows:

{{< code-snippet path="/documentation/headless/snippets/query-points/with-acorn/" >}}

ACORN is disabled by default.
Once enabled via the `enable` flag, it activates conditionally when estimated filter selectivity is below the threshold.
The optional `max_selectivity` value controls this threshold;
`0.0` means ACORN will never be used, `1.0` means it will always be used. The default value is `0.4`.
Selectivity is estimated as:
$$ \text{Estimated filter selectivity} =
   \frac{\text{Estimated number of points satisfying the filters}}
        {\text{Total number of points}}
$$
Since ACORN is significantly slower (approximately 2-10x in typical scenarios) but improves recall for restrictive filters, tuning this parameter is about deciding when the accuracy improvement justifies the performance cost.

## Batch Search API

The batch search API enables to perform multiple search requests via a single request.

Its semantic is straightforward, `n` batched search requests are equivalent to `n` singular search requests.

This approach has several advantages. Logically, fewer network connections are required which can be very beneficial on its own.

More importantly, batched requests will be efficiently processed via the query planner which can detect and optimize requests if they have the same `filter`.

This can have a great effect on latency for non trivial filters as the intermediary results can be shared among the request.

In order to use it, simply pack together your search requests. All the regular attributes of a search request are of course available.

{{< code-snippet path="/documentation/headless/snippets/query-points/batch-search/" >}}

The result of this API contains one array per search requests.

```json
{
  "result": [
    [
        { "id": 10, "score": 0.81 },
        { "id": 14, "score": 0.75 },
        { "id": 11, "score": 0.73 }
    ],
    [
        { "id": 1, "score": 0.92 },
        { "id": 3, "score": 0.89 },
        { "id": 9, "score": 0.75 }
    ]
  ],
  "status": "ok",
  "time": 0.001
}
```

### Handle Errors Per Query {products="clusters[1.21.0],!serverless"}

By default (`"on_error": "fail_batch"`), one failing query fails the whole batch. With `"on_error": "fail_query"`, only that query fails and the others still return results:

{{< code-snippet path="/documentation/headless/snippets/query-points/batch-search-fail-query/" >}}

A failed query returns an empty `points` array and an `error` with a `code` (`point_not_found`, `not_found`, `bad_request`, or `other`), a `message`, and, for `point_not_found`, the `point_id`:

```json
{
  "result": [
    { "points": [ { "id": 10, "score": 0.81 } ] },
    {
      "points": [],
      "error": {
        "code": "point_not_found",
        "message": "No point with id 99999 found",
        "point_id": 99999
      }
    }
  ],
  "status": "ok",
  "time": 0.001
}
```

Only query-specific errors fail individual queries: missing referenced points, invalid text queries, or failures to convert a query into a shard request.

Authorization, strict mode, missing collections, inference, vector resolution, shard, and transport errors, as well as timeouts, still fail the entire batch.

`on_error` is supported only by `query/batch`.

## Query by ID

Whenever you need to use a vector as an input, you can always use a [point ID](/documentation/manage-data/points/#point-ids) instead.

{{< code-snippet path="/documentation/headless/snippets/query-points/by-existing-id/" >}}

The above example will fetch the default vector from the point with this id, and use it as the query vector.

If the `using` parameter is also specified, Qdrant will use the vector with that name.

### Query by ID From Another Collection {products="!serverless"}

It is also possible to reference an ID from a different collection, by setting the `lookup_from` parameter.

{{< code-snippet path="/documentation/headless/snippets/query-points/by-existing-id-with-lookup/" >}}

In the case above, Qdrant will fetch the `"image-512"` vector from the specified point id in the 
collection `another_collection`.

<aside role="status">
 The fetched vector(s) must match the characteristics of the <code>using</code> vector, otherwise, an error will be returned.
</aside>


## Pagination

The Search and [recommendation](/documentation/search/explore/#recommendation-api) APIs allow you to skip the first results and return only the results starting from a specified offset:

Example:

{{< code-snippet path="/documentation/headless/snippets/query-points/with-offset/" >}}

This is equivalent to retrieving the 11th page with 10 records per page.

<aside role="alert">Large offset values may cause performance issues</aside>

Vector-based retrieval in general, and the HNSW index in particular, are not designed to be paginated. It is impossible to retrieve the Nth closest vector without internally retrieving the first N vectors first. However, using the `offset` parameter saves resources by reducing network traffic and the number of times the storage is accessed. Using the `offset` parameter internally retrieves `offset + limit` points, but only accesses the payload and vector of those points that are actually returned.

### Stable Ordering

Because HNSW search is approximate, the ranking of results can shift slightly between requests. As a result, paginating with `offset` can return the same point on multiple pages or skip points entirely.

There are several ways to work around this:

#### Client-Side Pagination

Retrieve a large batch in a single request and paginate through it on the client. For example, fetch the top 100 results at once and let the user browse them 10 at a time. This avoids multiple round-trips and guarantees no duplicates.

The trade-off is increased latency, and returning more data than the user actually needs.

#### Exact Search {products="!serverless"}

Use exact searches to bypass HNSW and scan all vectors, returning results in a stable, deterministic order. This ensures that offset-based pagination works correctly.

The trade-off is higher latency, which makes this practical only for small collections.

{{< code-snippet path="/documentation/headless/snippets/query-points/with-exact-search/" >}}

#### Exclude Seen IDs

To avoid duplicates, on subsequent pages, add a `must_not: has_id` filter containing all point IDs collected from previous pages. This excludes all previously seen points from the results:

{{< code-snippet path="/documentation/headless/snippets/query-points/with-id-exclusion-pagination/" >}}

Repeat this pattern on every page, expanding the exclusion list with each set of results.

<aside role="status">The exclusion list grows by <code>limit</code> entries per page. This approach works well for sequential, forward-only pagination. It isn't practical for jumping directly to an arbitrary page.</aside>

## Grouping API

It is possible to group results by a certain field. This is useful when you have multiple points for the same item, and you want to avoid redundancy of the same item in the results.

For example, if you have a large document split into multiple chunks, and you want to search or [recommend](/documentation/search/explore/#recommendation-api) on a per-document basis, you can group the results by the document ID.

Consider having points with the following payloads:

```json
[
    {
        "id": 0,
        "payload": {
            "chunk_part": 0, 
            "document_id": "a"
        },
        "vector": [0.91]
    },
    {
        "id": 1,
        "payload": {
            "chunk_part": 1, 
            "document_id": ["a", "b"]
        },
        "vector": [0.8]
    },
    {
        "id": 2,
        "payload": {
            "chunk_part": 2, 
            "document_id": "a"
        },
        "vector": [0.2]
    },
    {
        "id": 3,
        "payload": {
            "chunk_part": 0, 
            "document_id": 123
        },
        "vector": [0.79]
    },
    {
        "id": 4,
        "payload": {
            "chunk_part": 1, 
            "document_id": 123
        },
        "vector": [0.75]
    },
    {
        "id": 5,
        "payload": {
            "chunk_part": 0, 
            "document_id": -10
        },
        "vector": [0.6]
    }
]
```

With the ***groups*** API, you will be able to get the best *N* points for each document, assuming that the payload of the points contains the document ID. Of course there will be times where the best *N* points cannot be fulfilled due to lack of points or a big distance with respect to the query. In every case, the `group_size` is a best-effort parameter, akin to the `limit` parameter.

### Search Groups

REST API ([Schema](https://api.qdrant.tech/api-reference/search/query-points-groups)):

{{< code-snippet path="/documentation/headless/snippets/query-groups/basic/" >}}

The output of a ***groups*** call looks like this:

```json
{
    "result": {
        "groups": [
            {
                "id": "a",
                "hits": [
                    { "id": 0, "score": 0.91 },
                    { "id": 1, "score": 0.85 }
                ]
            },
            {
                "id": "b",
                "hits": [
                    { "id": 1, "score": 0.85 }
                ]
            },
            {
                "id": 123,
                "hits": [
                    { "id": 3, "score": 0.79 },
                    { "id": 4, "score": 0.75 }
                ]
            },
            {
                "id": -10,
                "hits": [
                    { "id": 5, "score": 0.6 }
                ]
            }
        ]
    },
    "status": "ok",
    "time": 0.001
}
```

The groups are ordered by the score of the top point in the group. Inside each group the points are sorted too.

If the `group_by` field of a point is an array (e.g. `"document_id": ["a", "b"]`), the point can be included in multiple groups (e.g. `"document_id": "a"` and `document_id: "b"`).

{{< island
    path="content/documentation/headless/search/grouping"
    ratio="760 / 387"
    title="Grouping the example points by `document_id`, with a `group_size` of 2."
>}}
![Points grouped by document ID. Group a holds points 0 and 1, group b holds point 1, group 123 holds points 3 and 4, and group -10 holds point 5.](/docs/search-groups.svg)
{{< /island >}}

<aside role="status">This feature relies heavily on the `group_by` key provided. To improve performance, make sure to create a dedicated index for it.</aside>

**Limitations**:

* Only [keyword](/documentation/manage-data/payload/#keyword) and [integer](/documentation/manage-data/payload/#integer) payload values are supported for the `group_by` parameter. Payload values with other types will be ignored.
* At the moment, pagination is not enabled when using **groups**, so the `offset` parameter is not allowed.

### Lookup in Groups {products="!serverless"}

When the points in a group share large fields like titles, abstracts, or full document vectors, copying that data onto every point inflates storage and forces you to rewrite every chunk whenever a shared field changes.

`with_lookup` solves this. Store the shared data once in a separate collection, then attach it to each group at query time using the [groups API](#grouping-api).

{{< island
    path="content/documentation/headless/search/lookup"
    ratio="760 / 320"
    title="With `with_lookup`, each group gets the point from the lookup collection whose ID equals the group ID."
>}}
![Groups 200 and 201 each get the point with the same ID from the documents collection as their lookup. Document 202 matches no group.](/docs/search-groups-lookup.svg)
{{< /island >}}

<aside role="status">Store only document-level metadata (e.g., titles, abstracts) in the lookup collection, not chunks or duplicated data.</aside>

Set up the two collections. `chunks` holds one point per chunk with its own vector. `documents` holds one point per document with payload only. The payload index on `document_id` lets `group_by` work on that field.

{{< code-snippet path="/documentation/headless/snippets/query-groups/with-lookup-setup/" >}}

Ingest both collections, with `documents` populated before any query that uses `with_lookup`.

{{< code-snippet path="/documentation/headless/snippets/query-groups/with-lookup-ingest/" >}}

The lookup is a plain join by point id, not a vector search:

- The `documents` collection must already contain a point whose id matches the `group_by` value from each chunk.
- The id types must match. A string `group_by` value against integer point ids returns an empty `lookup` field with no error.
- Group ids without a matching point in `documents` get an empty `lookup` field.

Query the `chunks` collection with `group_by="document_id"` and `with_lookup` pointing at the `documents` collection:

{{< code-snippet path="/documentation/headless/snippets/query-groups/with-lookup/" >}}

You can also pass `with_lookup="documents"` as a shorthand. It uses the server defaults (`with_payload=True`, `with_vectors=False`), so the documents' vectors are not returned. Use the explicit `WithLookup(...)` form when you need those vectors back.

The looked-up result appears under `lookup` in each group. Below, chunk id 1 shows up in both groups because its `document_id` payload is an array (`[200, 201]`), placing the chunk into every matching group.

```json
{
    "result": {
        "groups": [
            {
                "id": 200,
                "hits": [
                    { "id": 0, "score": 0.91 },
                    { "id": 1, "score": 0.85 }
                ],
                "lookup": {
                    "id": 200,
                    "payload": {
                        "title": "Document A",
                        "text": "This is document A"
                    }
                }
            },
            {
                "id": 201,
                "hits": [
                    { "id": 1, "score": 0.85 }
                ],
                "lookup": {
                    "id": 201,
                    "payload": {
                        "title": "Document B",
                        "text": "This is document B"
                    }
                }
            }
        ]
    },
    "status": "ok",
    "time": 0.001
}
```

For a collection of 20 000 documents with around 24 chunks each, duplicating ~3 KB of document-level data on every chunk adds up to ~1.4 GB. Storing those fields once per document in the `documents` collection brings that down to ~60 MB. The split pays off when the shared fields are large or change often, since updating one point in `documents` shows up under every chunk's group at query time.

## Random Sampling {version="1.11.0"}

In some cases it might be useful to retrieve a random sample of points from the collection. This can be useful for debugging, testing, or for providing entry points for exploration.

Random sampling API is a part of [Universal Query API](#query-api) and can be used in the same way as regular search API.

{{< code-snippet path="/documentation/headless/snippets/query-points/random-sample/" >}}

<aside role="status">If you need a sample that's reproducible across queries, for example for recall evaluation or a train/test split, use the <a href="/documentation/search/filtering/#slice">slice filter condition</a> instead. It returns the same subset of points every time.</aside>

## Query Planning

Depending on the filter used in the search - there are several possible scenarios for query execution.
Qdrant chooses one of the query execution options depending on the available indexes, the complexity of the conditions and the cardinality of the filtering result.
This process is called query planning.

The strategy selection process relies heavily on heuristics and can vary from release to release.
However, the general principles are:

* planning is performed for each segment independently (see [storage](/documentation/manage-data/storage/) for more information about segments)
* prefer a full scan if the amount of points is below a threshold
* estimate the cardinality of a filtered result before selecting a strategy
* retrieve points using payload index (see [indexing](/documentation/manage-data/indexing/)) if cardinality is below threshold
* use filterable vector index if the cardinality is above a threshold
* use ACORN when the selectivity (ratio) is low, but the cardinality (an amount) is still high

You can adjust the threshold using a [configuration file](https://github.com/qdrant/qdrant/blob/master/config/config.yaml), as well as independently for each collection.
