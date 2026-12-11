---
section: feature-grid
weight: 20
header:
  kicker: Why Qdrant
  title: Answer the First Query as Fast as the Thousandth
items:
  - title: The index and quantized vectors stay in RAM on your cluster.
    text: Qdrant holds the HNSW graph and the compressed vectors in memory on nodes you size, so a collection that sat quiet for an hour answers at the same latency as one under load.
    icon: layers
  - title: Original vectors stay on disk for rescoring.
    text: Quantized vectors answer the search and the full-precision vectors rescore the top candidates, so memory goes to speed and disk holds the rest.
    icon: funnel
  - title: Writes are searchable when the upsert returns.
    text: Upsert with wait set to true and the next query sees the point.
    icon: puzzle
columns: 3
appearance: cards
marker: icon
---
