---
section: feature-grid
weight: 40
header:
  kicker: Embeddings and retrieval
  title: Embed and Retrieve at Scale for RAG and LLMs
items:
  - title: Embed text server-side with Cloud Inference.
    text: Send raw text at upsert and at query time and Qdrant Cloud creates the embeddings with the model you pick, so an embedding workflow is one API call with the text in it.
    icon: layers
  - title: Retrieve multi-vector representations inside the query.
    text: Store several vectors per point, including ColBERT-style multi-vectors, and rerank the shortlist with MaxSim in the same request.
    icon: funnel
  - title: Search at scale on a distributed cluster.
    text: A purpose-built vector search engine written in Rust, Qdrant shards a collection across nodes and replicates it for throughput and resilience.
    icon: puzzle
columns: 3
appearance: cards
marker: icon
---
