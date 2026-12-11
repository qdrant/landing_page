---
section: feature-rows
weight: 20
rows:
  - tag: Vector database
    title: What to Test When You Choose a Vector Database
    text: Whether you searched for a vector database, a vectordb, or a db vector, the same questions decide the pick. Qdrant is an open source vector search engine, written in Rust under Apache 2.0.
    points:
      - label: Filter inside the search.
        text: Qdrant applies payload filters while it traverses the HNSW graph, so every result already matches the user, product, or date range you scoped.
      - label: Match keywords and meaning in one call.
        text: Run dense and sparse retrieval in one Query API request and fuse the two rankings with Reciprocal Rank Fusion (RRF).
      - label: Boost memory efficiency.
        text: Scalar quantization stores your vectors in 4x less memory than float32, and binary or product quantization compresses them further.
    visual:
      name: diagram
      diagram: styled/filtered-route
      aspect: 552 / 420
---
