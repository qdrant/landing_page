---
section: feature-rows
weight: 20
rows:
  - tag: HNSW index
    title: Tune One HNSW Index for Speed and Recall
    text: Qdrant indexes dense vectors with HNSW, the graph behind fast similarity search at scale. It finds nearest neighbors in a fraction of the comparisons a full scan takes.
    points:
      - label: Tune build and search separately.
        text: Set m and ef_construct when the graph is built, and raise hnsw_ef per query for higher recall.
      - label: Check recall against exact results.
        text: "Set exact: true on a query to run a full scan and compare the approximate results with it."
      - label: Rebuild faster, on GPUs too.
        text: Qdrant reuses the existing HNSW index to speed up the next build, and Qdrant Cloud supports GPUs for indexing on AWS.
    visual:
      name: diagram
      diagram: styled/filtered-route
      aspect: 552 / 420
---
