---
label: Why It Matters
title: Pick the Right Embedding Model, Or Bring Your Own
subheading: Use the embedding model that fits your use case.
description: >-
  Every hosted model is free to use on every Managed Cloud cluster, including free-tier
  clusters: dense models like all-MiniLM-L6-v2 and mxbai-embed-large-v1, sparse models like
  SPLADE and BM25, and a ColBERT multivector model.


  Choose a hosted model or bring your own API key for an external provider. Send text, and
  Qdrant embeds and searches in one call. For images, use a multimodal model from an
  external provider, such as Cohere.
link:
  text: Follow the embedding model migration guide
  url: /documentation/tutorials-operations/embedding-model-migration/
cards:
  - id: 0
    icon:
      src: /icons/outline/shield-check-blue.svg
      alt: Shield
    title: Embed without a separate service
    description: >-
      Qdrant embeds and searches in the same request, so there's no embedding service to
      run, scale, or call from your application.
  - id: 1
    icon:
      src: /icons/outline/layers-blue.svg
      alt: Layers
    title: Dense, sparse, and multivector models ready for hybrid search
    description: >-
      Managed Cloud hosts dense, sparse, and multivector text models, including SPLADE and
      BM25 for keyword-precise retrieval, all callable through the same API you search
      with.
  - id: 2
    icon:
      src: /icons/outline/puzzle-blue.svg
      alt: Puzzle
    title: Bring your own model or provider
    description: >-
      Point the client at an
      <a href="/documentation/inference/external-inference-providers/">externally hosted model</a>,
      or run your own
      <a href="/documentation/fastembed/fastembed-postprocessing/">client-side inference</a>
      locally using Qdrant's FastEmbed library. You're never locked to a fixed model
      catalog.
  - id: 3
    icon:
      src: /icons/outline/square-pen-blue.svg
      alt: Edit
    title: Swap and test without rebuilding
    description: >-
      Retrieval performance and domain specificity both depend on the embedding model
      you choose. Swapping models on Managed Cloud makes migration significantly easier.
sitemapExclude: true
---
