---
section: feature-grid
weight: 30
header:
  kicker: Embeddings and ranking
  title: Let Qdrant Cloud Create the Embeddings
  description: Qdrant Cloud Inference generates dense, sparse, and multimodal embeddings inside Qdrant Cloud, or proxies requests to OpenAI, Cohere, and Jina.
items:
  - title: Send text and get results.
    text: Pass a document with the text and model name, and Cloud Inference handles the embedding.
    icon: layers
  - title: Rerank at the token level.
    text: Fetch candidates with a fast first query, then rerank them with a ColBERT multivector, scored by MaxSim on the server, in the same request.
    icon: puzzle
  - title: Lower the cost of RAG storage.
    text: Scalar quantization stores your vectors in 4x less memory than float32.
    icon: hard-drive
columns: 3
appearance: cards
marker: icon
---
