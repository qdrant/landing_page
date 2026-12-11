---
section: feature-rows
weight: 20
rows:
  - tag: Approximate nearest neighbor
    title: Find the Nearest Vectors Fast With Approximate Nearest Neighbor Search
    text: Qdrant indexes vectors in an HNSW graph, a graph-based approximate nearest neighbor index that makes large-scale search fast at a small, measurable recall cost.
    points:
      - label: Tune speed against recall per query.
        text: Raise hnsw_ef to visit more of the graph for higher recall, or lower it for speed.
      - label: Check against exact results.
        text: "Set exact: true to run a full scan and compare the approximate results with the ground truth."
      - label: Choose what sits in memory.
        text: Keep vectors or the index on disk for collections that outgrow RAM, and keep the hot path in memory.
    visual:
      name: diagram
      diagram: styled/filtered-route
      aspect: 552 / 420
---
