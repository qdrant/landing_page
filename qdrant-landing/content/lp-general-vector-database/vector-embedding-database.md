---
section: feature-grid
weight: 30
header:
  kicker: Vector embedding database
  title: Keep Each Embedding Next to the Data You Filter On
  description: In a vector embedding database setup, each Qdrant point holds its vectors and a JSON payload, so you filter and rank in the same place you store.
items:
  - title: Store several vector types per point.
    text: Keep dense and sparse vectors next to each other in one collection.
    icon: layers
  - title: Create embeddings in the cluster.
    text: Qdrant Cloud Inference generates dense, sparse, and multimodal embeddings inside Qdrant Cloud.
    icon: puzzle
  - title: Index the fields you filter on.
    text: Create a payload index on a field, and Qdrant adds filter-aware links to the HNSW graph.
    icon: funnel
columns: 3
appearance: cards
marker: icon
---
