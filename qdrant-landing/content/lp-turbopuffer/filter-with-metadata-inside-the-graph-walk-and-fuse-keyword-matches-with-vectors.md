---
section: feature-rows
weight: 30
rows:
  - tag: Hybrid search
    title: Filter With Metadata Inside the Graph Walk and Fuse Keyword Matches With Vectors
    points:
      - label: Apply payload filters during the HNSW traversal.
        text: Qdrant evaluates the filter as it walks the graph, so a selective filter keeps both recall and speed on the same index.
      - label: Keep every tenant in one collection with a tenant filter.
        text: A keyword payload index with is_tenant set to true builds a sub-index per tenant, so filtering by tenant is the fast path.
      - label: Fuse keyword and vector results inside the query.
        text: Hybrid search runs a BM25 prefetch and a dense prefetch and combines them with reciprocal rank fusion into one ranked list.
    visual:
      name: diagram
      diagram: styled/hybrid
      aspect: 552 / 320
---
