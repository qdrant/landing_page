---
section: feature-rows
weight: 20
rows:
  - tag: Hybrid search
    title: Rank Keyword and Vector Matches in One Query
    text: Some queries need exact terms, like a part number or a legal phrase. Others need meaning. Run both in one hybrid search query and get a single ranked list back.
    points:
      - label: Index keywords and meaning in one collection.
        text: Score exact terms with BM25 on the text Qdrant already stores, or with sparse vectors, next to your dense vectors.
      - label: Merge both rankings in one request.
        text: Fuse the keyword and vector rankings with Reciprocal Rank Fusion (RRF) and put documents that rank well on both lists first.
      - label: Filter inside the search.
        text: Qdrant applies payload filters while it searches, so results stay accurate when filters are strict.
    visual:
      name: diagram
      diagram: styled/hybrid
      aspect: 552 / 320
---
