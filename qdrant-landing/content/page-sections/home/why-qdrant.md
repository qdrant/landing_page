---
section: feature-rows
weight: 30
header:
  kicker: Why Qdrant?
  title: Build for Production-Grade AI Search
  description: Engineered for real-time retrieval with the speed, accuracy, and scale that modern AI demands.
  action: { label: Start Free in Qdrant Cloud, href: "https://cloud.qdrant.io/signup" }
rows:
  - title: Expansive Metadata Filters
    text: Store metadata in JSON and use advanced filters, such as `nested`, `text`, `geo`, `has_vector`, and more.
    link: { label: Learn About Metadata Filters, href: /documentation/manage-data/payload/ }
    visual:
      name: code-panel
      title: POST /collections/products/points/query
      language: json
      code: |
        {
          "query": [0.2, 0.1, 0.9, 0.7],
          "filter": {
            "must": [
              {
                "key": "category",
                "match": { "value": "electronics" }
              },
              { "key": "price", "range": { "lte": 500 } },
              {
                "key": "store_location",
                "geo_radius": {
                  "center": { "lon": 13.403683, "lat": 52.520711 },
                  "radius": 1000.0
                }
              },
              {
                "key": "description",
                "match": { "text": "wireless noise cancelling" }
              }
            ]
          },
          "with_payload": true,
          "limit": 10
        }
  - title: Native Hybrid Search (Dense + Sparse)
    text: Blend keyword and vector search in one query – use dense or sparse vectors. Supports BM25, SPLADE++, and miniCOIL.
    link: { label: Explore Hybrid Search, href: /documentation/search/hybrid-queries/ }
    visual: { name: diagram, diagram: hybrid, aspect: "552 / 320", phoneAspect: "1 / 1" }
  - title: Built-in Multivector
    text: Set new standards for relevance; make the retrieval layer more expressive, flexible, and multimodal with multiple vectors per object.
    link: { label: See Documentation, href: /documentation/tutorials-search-engineering/using-multivector-representations/ }
    visual: { name: diagram, diagram: late-interaction, aspect: "552 / 400", phoneAspect: "1 / 1" }
  - title: Efficient, One-Stage Filtering
    text: Filters are applied during HNSW traversal — no pre- or post-filtering. High recall with low latency, even under complex conditions.
    link: { label: See Documentation, href: /articles/filterable-hnsw/ }
    visual: { name: diagram, diagram: filtered-route, aspect: "552 / 420" }
  - title: Full-Spectrum Reranking
    text: Infuse business logic with score boosting, achieve token-level precision with late interaction models (e.g. ColBERT), diversify results with Maximal Marginal Relevance (MMR)
    link: { label: See Documentation, href: /documentation/tutorials-basics/reranking-hybrid-search/ }
    visual: { name: diagram, diagram: rerank, aspect: "552 / 400" }
---
