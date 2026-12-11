---
section: feature-rows
weight: 20
rows:
  - tag: Why Qdrant
    title: Run Full Text BM25 Queries and Pass Candidates Into Hybrid Search
    points:
      - label: Run a BM25 query against any indexed payload field.
        text: Issue a text query on the payload field you have indexed for full text search and Qdrant scores results with BM25.
      - label: Pass BM25 candidates into dense vector search as a prefetch.
        text: A text query can act as a prefetch stage, letting you feed BM25 candidates directly into a dense vector search for full hybrid search in one pipeline.
      - label: Match points whose text contains at least one query term.
        text: A point matches the query when its text contains at least one of the terms you supply.
    visual:
      name: diagram
      diagram: styled/fulltext
      aspect: 552 / 420
---
