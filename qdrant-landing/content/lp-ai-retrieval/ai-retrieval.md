---
section: feature-rows
weight: 20
rows:
  - tag: AI retrieval
    title: Better Answers Start With Better Retrieval
    text: To turn a promising RAG demo into reliable answers, start with retrieval. When the search returns the right chunks, the LLM has what it needs to answer well. Qdrant gives the retrieval step of your RAG pipeline architecture the controls to get context right.
    points:
      - label: Filter on metadata during the search.
        text: Qdrant applies payload filters while it traverses the HNSW graph, so every result already matches the user, product, or date range you scoped. Create a payload index on each field you filter on to keep filtered search fast.
      - label: Match keywords and meaning in one call.
        text: Run dense and sparse retrieval in one Query API request and fuse the two rankings with Reciprocal Rank Fusion (RRF).
      - label: Rank by your business logic.
        text: Boost results by recency, document section, or any payload field with score formulas.
    visual:
      name: diagram
      diagram: styled/rag
      width: 720
      aspect: 16 / 9
---
