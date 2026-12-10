---
title: "FastEmbed 0.10 - Apple GPU Support & Faster Inference"
draft: false
slug: fastembed-0.10.x
short_description: "FastEmbed 0.10 runs on the Apple GPU, batches text faster on every device, and uses far less memory."
description: "FastEmbed 0.10 adds CoreML support for Apple silicon, length-sorted batching, lower memory use, and new models including mxbai-edge-colbert and papr-embed-code-1."
preview_image: /blog/fastembed-0.10.x/social_preview.jpg
social_preview_image: /blog/fastembed-0.10.x/social_preview.jpg
date: 2026-12-11
author: Dylan Couzon, Anush
author_profile: dylan-couzon
featured: true
tags:
  - fastembed
  - embeddings
  - apple silicon
  - coreml
  - onnx
---

[**FastEmbed 0.10.0 is out!**](https://github.com/qdrant/fastembed/releases/tag/v0.10.0) This release brings many changes from 29 contributors. Let's look at the main features for this version:

**Apple GPU Support:** Pass one extra argument and embeddings run 3 to 7 times faster than on the CPU.

**Faster Batching:** Texts are batched by length, so short ones no longer pad out to the longest. Mixed-length text now embeds about 3.5 times faster than before, on both CPU and GPU.

**Less Memory:** A long-text job that used to hold 7.6 GB of memory now holds 865 MB.

**New Models:** mxbai-edge-colbert-v0-17m, a 68 MB ColBERT model, and papr-embed-code-1 for code search.

## Embeddings on the Apple GPU

![Section 1](/blog/fastembed-0.10.x/section-1.png)

Until now, FastEmbed on a Mac only used the CPU. Version 0.10 runs on the Apple GPU through CoreML. All you pass is the CoreML provider, and there's nothing extra to install.

```python
from fastembed import TextEmbedding

model = TextEmbedding(
    "BAAI/bge-small-en-v1.5",
    providers=["CoreMLExecutionProvider"],
)
embeddings = list(model.embed(documents))
```

On an M2 Air, text embedding models ran 3 to 7 times faster than on the CPU, with the same vectors. Bigger models gain the most, with bge-large-en-v1.5 at 6.6 times. Rerankers, the miniCOIL sparse model, and image models like CLIP run on the GPU too.

With bge-small-en-v1.5 on the GPU, FastEmbed embedded 82.8 documents per second, against 79.5 for Sentence Transformers with PyTorch. Its install is 5.8 times smaller.

The first load compiles the model and caches it. That takes from about 20 seconds for a small model to 8 minutes for a large one, and later loads take under a second.

## Faster and Leaner Everywhere

![Section 2](/blog/fastembed-0.10.x/section-2.png)

A batch is padded to its longest text, so one long document in a batch of short texts turns most of the work into padding. FastEmbed now sorts texts by length before batching and returns the results in your original order. On an NVIDIA L4, bge-small embeds 2,203 FiQA documents per second, up from 648 in 0.9.1. On an 8-core Xeon, 1,000 mixed-length texts took 74 seconds to embed with bge-small before this release, and 21 seconds now. Rerankers sort their pairs too: reranking 1,000 documents with ms-marco-MiniLM-L-6-v2 went from 27 seconds to 5.

Most image models are 2 to 3 times faster on phone-sized photos, because FastEmbed now shrinks them while decoding. CLIP's peak memory also dropped by half.

onnxruntime used to hold on to the memory of its biggest batch until the process exited. FastEmbed now makes it release that memory after each run, which is how the 7.6 GB jina-embeddings-v2-base-en job got down to 865 MB.

FastEmbed also picks a thread count that fits the machine: one thread per physical core, within Docker's CPU limits. In a container limited to 4 CPUs, `parallel=0` no longer starts a worker for every CPU on the host.

## New Models

![Section 3](/blog/fastembed-0.10.x/section-3.png)

**mixedbread-ai/mxbai-edge-colbert-v0-17m:** A 68 MB ColBERT model that reads up to 8,000 tokens.

**papr-ai/papr-embed-code-1-0.6b:** Papr's code embedding model, with a 1.12 GB int8 version alongside the full one. In [Does a Code-Tuned Embedding Model Pay Off?](/blog/papr-embed-code/), we tested it on code it never saw.

For everything else in this release, see the [release notes](https://github.com/qdrant/fastembed/releases/tag/v0.10.0). Thanks to everyone who contributed to it.

## Engage

We would love to hear your thoughts on this release. If you have any questions or feedback, join our [Discord](https://discord.gg/qdrant) or create an issue on [GitHub](https://github.com/qdrant/fastembed/issues).