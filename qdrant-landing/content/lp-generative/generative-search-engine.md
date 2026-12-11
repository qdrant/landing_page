---
section: feature-rows
weight: 20
rows:
  - tag: Generative search engine
    title: Retrieve the Right Context for Every Generated Answer
    text: A generative search engine writes its answer from the results retrieval hands it. When the search returns the right passages, the LLM has what it needs to answer well. Qdrant, an open source vector search engine written in Rust, runs that retrieval step.
    points:
      - label: Match keywords and meaning in one call.
        text: Run dense and sparse retrieval in one Query API request and fuse the two rankings with Reciprocal Rank Fusion (RRF).
      - label: Filter on metadata during the search.
        text: Qdrant applies payload filters while it traverses the HNSW graph, so every passage already matches the user, product, or date range you scoped.
      - label: Rank by your business logic.
        text: Boost results by recency, document section, or any payload field with score formulas.
    visual:
      name: diagram
      diagram: styled/rag
      width: 720
      aspect: 16 / 9
---
