---
title: FAQs
questions:
  - id: 0
    question: Which models are available through Cloud Inference?
    answer: Qdrant hosts text embedding models for dense, sparse, and multivector search, including all-MiniLM-L6-v2, multilingual-e5-small, mxbai-embed-large-v1, SPLADE, BM25, and answerai-colbert-small-v1. The Inference tab in the Cloud Console lists the current models and their dimensions. You can also call models from external providers, such as OpenAI, Cohere, and OpenRouter, with your own API key.
  - id: 1
    question: Can free-tier clusters use every model?
    answer: Yes. Every Qdrant-hosted model works on free-tier clusters at no token cost, including mxbai-embed-large-v1 and SPLADE.
  - id: 2
    question: How much does Cloud Inference cost?
    answer: Qdrant-hosted models carry no token charges. You pay only for your cluster's resources. External providers bill you directly for requests made with your API key.
  - id: 3
    question: Can I build image or multimodal search with Cloud Inference?
    answer: Yes, through an external provider. Send images to a multimodal model such as jinaai/jina-clip-v2 or cohere/embed-v4.0, and search them with text, since each model puts images and text in the same vector space. You can also run an image model locally with FastEmbed and upload the vectors, or embed image captions with a hosted text model.
  - id: 4
    question: What happened to the CLIP models?
    answer: Qdrant removed qdrant/clip-vit-b-32-text and qdrant/clip-vit-b-32-vision from Cloud Inference in December 2026. For image search, switch to a multimodal model from an external provider, such as Cohere, or run CLIP locally with FastEmbed. A different model produces incompatible vectors, so re-embed your images if you switch models.
  - id: 5
    question: Can I use my own fine-tuned embedding model with Managed Cloud?
    answer: Yes. You can point the client at an externally hosted model, or generate vectors yourself and upsert them as raw vectors. This client-side approach runs entirely in your application, for example with Qdrant's FastEmbed library, and is separate from Cloud Inference. To add a model to our hosted lineup, request it at <a href="https://support.qdrant.io/" target="_blank">support.qdrant.io</a>.
  - id: 6
    question: Is Cloud Inference available on Hybrid Cloud, Private Cloud, or open source?
    answer: No. Cloud Inference is a Managed Cloud feature. On Hybrid Cloud, Private Cloud, and open source Qdrant, generate embeddings in your application, for example with FastEmbed, or call your embedding provider directly, and use BM25 on the full-text index for keyword search.
  - id: 7
    question: Which regions is Cloud Inference available in?
    answer: Inference runs in the EU for clusters in EU regions and in the US for clusters in all other regions. The exceptions are all-MiniLM-L6-v2, multilingual-e5-small, and answerai-colbert-small-v1, which run in the US for every cluster. BM25 runs inside the cluster itself.
sitemapExclude: true
---
