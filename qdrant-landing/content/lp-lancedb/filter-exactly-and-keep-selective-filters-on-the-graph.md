---
section: feature-rows
weight: 20
rows:
  - tag: Why Qdrant
    title: Filter Exactly and Keep Selective Filters on the Graph
    points:
      - label: A filter returns the points that match it.
        text: Payload indexes evaluate each condition exactly, so a filtered result set holds matching points only.
      - label: Selective filters stay on the HNSW path.
        text: Qdrant applies the filter during the graph walk, so a filter that matches few points keeps recall and speed on the same index.
      - label: Update points in place.
        text: Set or overwrite a point's payload and vectors by id, and the next query sees the change.
    visual:
      name: diagram
      diagram: styled/filtered-route
      aspect: 552 / 420
---
