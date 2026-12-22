---
title: "FastEmbed"
short_description: "FastEmbed is a lightweight, ONNX-based embedding library from Qdrant for fast, accurate dense, sparse, and multivector inference in Python."
description: "FastEmbed is Qdrant's lightweight ONNX-based embedding library for generating dense, sparse, and multivector embeddings with minimal dependencies and high accuracy."
weight: 305
partition: develop
---

# What is FastEmbed?
FastEmbed is a lightweight Python library built for embedding generation. It supports popular embedding models and offers a user-friendly experience for embedding data into vector space. 

By using FastEmbed, you can ensure that your embedding generation process is not only fast and efficient but also highly accurate, meeting the needs of various machine learning and natural language processing applications.

FastEmbed easily integrates with Qdrant for a variety of multimodal search purposes.

## Using FastEmbed

[Browse supported models](/documentation/embeddings/fastembed/) to compare embedding model dimensions and licenses.

| Type         | Guide                                                                                  | What you'll learn                                                                                  |
|--------------|----------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------|
| **Beginner** | [Generate Text Embeddings](/documentation/fastembed/fastembed-quickstart/)             | Install FastEmbed and generate dense text embeddings                                               |
|              | [Dense Embeddings + Qdrant](/documentation/fastembed/fastembed-semantic-search/)       | Generate and index dense embeddings for semantic similarity search                                 |
| **Advanced** | [miniCOIL Sparse Embeddings + Qdrant](/documentation/fastembed/fastembed-minicoil/)    | Use Qdrant's sparse neural retriever for exact text search                                         |
|              | [SPLADE Sparse Embeddings + Qdrant](/documentation/fastembed/fastembed-splade/)        | Generate sparse neural embeddings for exact text search                                            |
|              | [ColBERT Multivector Embeddings + Qdrant](/documentation/fastembed/fastembed-colbert/) | Generate and index multi-vector representations; **ideal for rescoring, or small-scale retrieval** |
|              | [Reranking with FastEmbed](/documentation/fastembed/fastembed-rerankers/)              | Re-rank top-K results using FastEmbed cross-encoders                                               |
|              | [Postprocessing](/documentation/fastembed/fastembed-postprocessing/)                   | Apply postprocessing techniques to embeddings after generation                                     |

## Why is FastEmbed useful?

- Light: Unlike other inference frameworks, such as PyTorch, FastEmbed requires very little external dependencies. Because it uses the ONNX runtime, it is perfect for serverless environments like AWS Lambda.
- Fast: By using ONNX, FastEmbed ensures high-performance inference across various hardware platforms.
- Accurate: FastEmbed aims for better accuracy and recall than models like OpenAI's `Ada-002`. It always uses model which demonstrate strong results on the MTEB leaderboard.
- Support: FastEmbed supports a wide range of models, including multilingual ones, to meet diverse use case needs.

**See also:** the [Generate Embeddings with FastEmbed](/documentation/tutorials-basics/generate-embeddings-fastembed/) tutorial for a worked end-to-end example.
