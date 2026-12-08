---
label: What You Get
title: Send Raw Text and Get Ranked Results Back
description: Qdrant Cloud Inference ships a set of hosted models you call through the same API you search with, plus a proxy to external providers such as OpenAI, Cohere, and OpenRouter.
image:
  src: /img/cloud-inference/inference-flow.png
  alt: Your application sending text to Qdrant Cloud Inference, which embeds it and writes to collections A, B, and C
items:
  - id: 0
    title: One call from query to result.
    description: >-
      Send text and get ranked results back. For images, call a multimodal model from an
      external provider, such as Cohere, in the same request. Your application code handles one
      request type, covering both vectorization and retrieval in a single operation.
  - id: 1
    title: Run hybrid search at no inference cost.
    description: >-
      Pair a dense model like all-MiniLM-L6-v2 or mxbai-embed-large-v1 with SPLADE or BM25.
      Every hosted model carries no token charges, including on free-tier clusters. Sparse
      and dense embeddings run together, so keyword precision and semantic recall are
      available in the same query through the same managed endpoint. Cluster resources bill
      as usual.
button:
  text: Read About Inference
  url: /documentation/inference/
sitemapExclude: true
---
