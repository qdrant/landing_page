---
title: "Hybrid Search in Qdrant"
short_description: "Run dense and sparse retrieval together: the queries each one gets wrong, what the second index costs, and how to tell if it helped."
description: "Decide whether to add hybrid search in Qdrant: the queries dense and sparse retrieval each get wrong, and how to measure the gain."
preview_dir: /articles_data/hybrid-search/preview
social_preview_image: /articles_data/hybrid-search/preview/social_preview.jpg
weight: 110
author: Dylan Couzon
author_link: https://www.linkedin.com/in/dcouzon/
date: 2026-08-24T09:00:00+03:00
draft: false
keywords:
  - hybrid search
  - sparse vectors
  - BM25
  - reciprocal rank fusion
  - search relevance
aliases:
  - /articles/hybrid-search/
guide_series: true
---

# Hybrid Search in Qdrant

![A spaceship streaks through space between a red wall of fire and a stream of blue light.](/articles_data/hybrid-search/preview/title.webp)

A search result can look plausible and still be wrong. Dense retrieval can return a document on the right topic but miss an exact identifier copied into the query. Sparse retrieval can miss a relevant document when the query describes it with terms the corpus doesn't use. Either way, your logs record a successful query.

Hybrid search runs dense and sparse retrieval over the same query, then merges their result lists. Dense retrieval adds semantic similarity, so paraphrases can rank together. Sparse retrieval adds weighted term matching for exact words and identifiers.

Compared with either retriever alone, hybrid search adds storage, indexing, and query work. Measure whether the gain is worth the cost instead of guessing.

## Dense and Sparse Retrieval Miss Different Things

Dense retrieval embeds the query and each document, then ranks the documents by vector similarity. The model can place paraphrases near each other, but exact strings may lose influence among documents with similar meanings.

Sparse retrieval represents text as weighted terms and scores the overlap between the query and document. BM25 sets those weights from term frequency, inverse document frequency, and document length. BM25 requires no trained model.

The product-search examples make that difference concrete. For each query, one retriever ranks a relevant product first, while the other ranks an irrelevant product first.

| Query | Dense Retrieval | Sparse Retrieval |
|---|---|---|
| french molding | french curves 6'' h x 6'' w x 1'' d rosette applique (Relevant) | french bread mold toast tray non-stick tray baking tray (Irrelevant) |
| wayfair comforters | wayfair basics comforter set (Relevant) | wayfair basics peva shower curtain liner (Irrelevant) |
| bathroom vanity knobs | carran 30'' single bathroom vanity set (Irrelevant) | damask mushroom knob (Relevant) |
| farmhouse cabinet | rustic storage cabinet (Irrelevant) | farmhouse 2 door accent cabinet (Relevant) |

For "french molding," sparse retrieval follows the terms "french" and "mold" to the wrong product. For "bathroom vanity knobs," dense retrieval finds the right category, while sparse retrieval follows "knobs" to the relevant product.

Learned sparse models change what the sparse side matches. [miniCOIL](/documentation/fastembed/fastembed-minicoil/) keeps BM25's term matching but reweights each term by context, so "bat" in a sports listing and "bat" in a wildlife guide no longer share one weight. [SPLADE](/documentation/fastembed/fastembed-splade/) adds related terms that the text never used. This recovers synonyms and moves sparse retrieval closer to what the dense retriever already covers. Start with BM25, then measure a learned model against it before adopting one.

Choose based on what you need to match and where you store the text.

| What you need | What to use |
|---|---|
| Rank text stored in a payload field | [BM25 on a full-text index](/documentation/search/text-search/full-text-search/#bm25) with `scoring` enabled (Qdrant v1.20+). |
| Rank documents without storing their text in the payload | [BM25 inference](/documentation/inference/inference-bm25/) with `Qdrant/bm25` to generate sparse vectors for documents and queries. |
| Weight terms by context or match related terms | [Learned sparse vectors](/documentation/search/text-search/sparse-vector-search/) from miniCOIL or SPLADE. |
| Require an exact SKU match | A [match filter](/documentation/search/filtering/#match) on a `keyword` field. It restricts results without changing their scores. |

If the text is already in your payload, you can [combine dense retrieval with BM25](/documentation/search/text-search/hybrid-search/) without generating sparse vectors or uploading the text again.

## Fusion Merges Two Rankings Into One

In Qdrant, a prefetch runs a search and passes its candidates to the main query. To combine dense retrieval with BM25, run one prefetch for the dense vector and another for the BM25 ranking. Fusion combines their candidate lists into one ordering.

Dense similarity and BM25 scores use different scales. Dense similarity is bounded, while BM25's magnitude depends on how many query terms match and how rare they are in the corpus. A fixed weight on the raw scores may balance one query but let BM25 dominate another. No single raw-score weight preserves the same balance across both.

{{< island path="content/documentation/headless/search-tuning/linear-combination" ratio="10 / 7" title="The dense scale stays similar, but the BM25 scale shifts across queries." >}}
![Two scatterplots compare candidate scores for Query A and Query B on identical axes. Dense similarity spans 0.6 to 0.9 in both panels. Query A's relevant and non-relevant documents have BM25 scores below 20, while Query B's documents spread from roughly 20 to 80.](/articles_data/hybrid-search/linear-combination.png)
{{< /island >}}

RRF avoids the scale mismatch by discarding score magnitude. DBSF normalizes each score distribution per query.

Reciprocal Rank Fusion, or RRF, reads only where each document landed in each list. That lets it combine a cosine similarity of 0.7 with a BM25 score of 12.4 without comparing the values directly. [Cormack, Clarke, and Buettcher](https://dl.acm.org/doi/10.1145/1571941.1572114) introduced the method in 2009, and it remains a standard way to combine ranked lists.

Distribution-Based Score Fusion, or DBSF, rescales each list using its average score and score spread, then adds the rescaled scores. This preserves the size of score gaps, so a strong lead from one retriever can affect the final ranking.

Neither method wins universally. Start with RRF, then compare DBSF against the same labeled queries.

Formula Queries serve a different purpose: they rescore retrieved candidates with an expression over their retrieval scores and payload values. For example, a formula can boost recent or in-stock items. It does not make unnormalized dense and BM25 scores directly comparable. [Custom scoring](/documentation/search/hybrid-queries/#custom-scoring-with-a-formula-query) covers the expression syntax.

Fusion only reorders. It works on the union of what the two prefetches returned, so a document neither one found cannot appear anywhere in the results.

If a relevant document falls below a prefetch cutoff, increasing one or both prefetch limits can expose it to fusion. A larger limit adds retrieval work, and it does not help if the retrievers still miss the document at greater depth. [Candidate depth](/documentation/search-tuning/candidate-depth/) explains how to test the limits, and the [hybrid query documentation](/documentation/search/hybrid-queries/) covers how prefetches feed fusion.

{{< island path="content/documentation/headless/search-tuning/candidate-boundary" ratio="3 / 1" title="The pale documents were never retrieved. If the right answer is one of them, no fusion method reaches it." >}}
![A collection drawn as a field of documents with two overlapping oval regions over it. Documents inside the left oval are red and labeled dense prefetch, documents inside the right oval are blue and labeled sparse prefetch, documents in the overlap are dark, and roughly a third of the documents sit outside both ovals in pale grey. A note reading candidate union passed to fusion points into the retrieved region.](/articles_data/hybrid-search/candidate-boundary.png)
{{< /island >}}

## What a Second Retriever Costs

Combining dense retrieval with BM25 requires a second index and an extra search per hybrid query. The benchmarks and Python example in this guide use BM25 sparse vectors. On one container serving one request at a time, the extra search raised median query latency by 0.60 to 1.47 ms. Measure the cost under your own concurrency and shard layout.

Since Qdrant v1.18, you can add a named sparse vector with `create_vector_name` without recreating the collection. You still need to populate the new vector for existing points. Qdrant can generate it from the text you send. [Update Vector Schema](/documentation/manage-data/collections/#update-vector-schema) covers the call.

A new collection declares both vector types from the start. The sparse vector needs the IDF modifier, which gives rare terms more weight than common ones. Without it, a common word can count as much as a part number.

```python
from qdrant_client import QdrantClient, models

client = QdrantClient(
    url="https://YOUR-CLUSTER.cloud.qdrant.io",
    api_key="<your-api-key>",
)

client.create_collection(
    collection_name="products",
    vectors_config={
        # size matches your dense model's output dimensions.
        "dense": models.VectorParams(size=384, distance=models.Distance.COSINE)
    },
    sparse_vectors_config={
        "bm25": models.SparseVectorParams(modifier=models.Modifier.IDF)
    },
)
```

After you upsert the products, query both named vectors in one request.

```python
from your_embedding_models import dense_embed

query_text = "Samsung Galaxy S24 Ultra 512GB"

results = client.query_points(
    collection_name="products",
    prefetch=[
        models.Prefetch(
            # The same query, embedded for the dense retriever.
            query=dense_embed(query_text),
            using="dense",
            limit=100,
        ),
        models.Prefetch(
            # Qdrant turns the same query into a BM25 vector on the server.
            query=models.Document(text=query_text, model="Qdrant/bm25"),
            using="bm25",
            limit=100,
        ),
    ],
    query=models.FusionQuery(fusion=models.Fusion.RRF),
    # Results returned to the caller.
    limit=10,
)
```

`using` selects the named vector for each prefetch, and `FusionQuery` merges the two lists. Both prefetch limits start at 100.

`models.Document` with `Qdrant/bm25` makes Qdrant compute the BM25 vector itself, so the sparse side needs no client library. It requires Qdrant v1.15.3 or later. Upsert your documents the same way so indexed and query vectors come from the same model.

## Measure Whether It Helps

Across five public datasets, default RRF beat the stronger individual retriever on four.

{{< chart id="hybrid/fusion" caption="DBPedia-entity is the exception: fusion scores lower than dense retrieval." >}}

Run the same labeled queries with dense retrieval, sparse retrieval, and fusion. Keep the models and candidate limits unchanged. Score each run with `nDCG@10`, which gives more credit to relevant documents near the top.

First, check whether fusion beats both retrievers. Review the queries where their rankings differ, then see whether the wins and losses cluster around important query types in your workload.

If one retriever finds relevant results that fusion ranks too low, tune the fusion method or weights. [How to Tune Hybrid Search](/documentation/search-tuning/how-to-tune-hybrid-search/) covers those settings. If both retrievers miss a result, fusion has no candidate to promote.

Recheck the winning setup on held-out queries. [Building a labeled set](/documentation/search-tuning/before-tuning-a-qdrant-collection/) covers query selection and held-out evaluation.

Dense retrieval may already cover much of a natural-language-only workload, but query shape alone cannot tell you whether hybrid search will help.

Keep the sparse retriever when the relevance gain justifies its measured indexing and latency cost.

## What to Test Next

- **Add more stages.** [Multi-stage queries](/documentation/search/hybrid-queries/#multi-stage-queries) retrieve with a cheap representation and rescore with an expensive one. Cross-encoder reranking puts the query and chunk into a model together. [When Is a Reranker Worth It?](/documentation/search-tuning/when-a-reranker-is-worth-it/) compares that approach with a tuned first stage.
- **Tune what you have.** The fusion method, the RRF constant, and the per-retriever weights can all move relevance without adding a stage. [How to Tune Hybrid Search](/documentation/search-tuning/how-to-tune-hybrid-search/) measures each one across the same five datasets.
