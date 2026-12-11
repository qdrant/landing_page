---
section: feature-rows
weight: 30
rows:
  - tag: Filtered hybrid search
    title: Filter Inside the Graph Search and Fuse Keyword Matches With Vectors
    points:
      - label: Apply payload filters during the HNSW graph walk.
        text: Qdrant evaluates the filter as it traverses the graph, so a selective filter keeps both recall and speed.
      - label: Fuse keyword and vector results inside the query.
        text: A BM25 prefetch and a dense prefetch, combined with reciprocal rank fusion, return one ranked list from one request.
      - label: Index the payload fields you filter on.
        text: Payload indexes apply to the fields in your filter conditions, so memory goes to the filters you use.
    visual:
      name: diagram
      diagram: styled/hybrid
      aspect: 552 / 320
---
