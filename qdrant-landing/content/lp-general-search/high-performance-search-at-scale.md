---
section: feature-grid
weight: 50
header:
  kicker: High-performance search at scale
  title: From Prototype to Billions of Vectors
  description: Qdrant is a vector search engine built entirely in-house, from the search algorithms to the storage engine. It's written in Rust.
items:
  - title: Grow to billions of vectors.
    text: Qdrant runs billion-scale workloads with predictable, low-latency search.
    icon: layers
  - title: Control memory and cost.
    text: Qdrant stores vectors as 32-bit floats, so memory grows with dimensionality. Turn on quantization to shrink that footprint.
    icon: hard-drive
  - title: Deploy where your data lives.
    text: Start on Qdrant Cloud, or run the same engine in your own infrastructure.
    icon: puzzle
  - title: Bazaarvoice
    text: "Bazaarvoice keeps billions of vectors on Qdrant Hybrid Cloud in its own VPC: about 100x less storage than in PostgreSQL, with sub-100 ms queries at about 98% nearest-neighbor accuracy."
    link:
      label: Read the Bazaarvoice case study
      href: https://qdrant.tech/blog/case-study-bazaarvoice/
    wide: true
columns: 3
appearance: cards
marker: icon
---
