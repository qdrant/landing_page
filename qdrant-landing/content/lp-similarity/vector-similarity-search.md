---
section: feature-grid
weight: 40
header:
  kicker: Vector similarity search
  title: Filter and Rank in One Vector Similarity Search
  description: Most apps filter and rank at once. Qdrant applies payload filters while it searches the vectors, so every result is both close and in scope.
items:
  - title: Filter inside the graph.
    text: Index a payload field, and Qdrant adds links between points that share its values, so filtered queries keep a connected path to the nearest neighbors.
    icon: funnel
  - title: Keep recall under tight filters.
    text: In Qdrant's published test on one million vectors, the default query planner held 99.9% to 100% recall@10 across four single-keyword filters, down to 0.012% of points.
    icon: layers
columns: 2
appearance: cards
marker: icon
---
