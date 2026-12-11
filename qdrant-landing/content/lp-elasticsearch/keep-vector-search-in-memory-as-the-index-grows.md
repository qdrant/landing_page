---
section: feature-grid
weight: 20
header:
  kicker: Why Qdrant
  title: Keep Vector Search in Memory as the Index Grows
items:
  - title: Vectors stay in RAM beside the index, compressed.
    text: Scalar quantization compresses each vector component from a 32-bit float to an 8-bit integer, 4x compression with minimal accuracy loss, so the working set keeps fitting as the collection grows.
    icon: layers
  - title: Queries keep serving from memory as the index grows.
    text: The original vectors stay on disk for rescoring while the quantized vectors answer the search, so a bigger collection costs disk and the query path stays in RAM.
    icon: funnel
  - title: Memory is sized to the vectors and index you store.
    text: Qdrant is written in Rust and holds the index and the quantized vectors in its own process, so the memory you give a node goes to search.
    icon: puzzle
columns: 3
appearance: cards
marker: icon
---
