---
title: "FastEmbed 0.10: Apple GPU Support and Faster Batches"
draft: false
slug: fastembed-0.10.x
short_description: "FastEmbed 0.10 runs on the Apple GPU, embeds batches up to twice as fast, and needs a fraction of the memory."
description: "FastEmbed 0.10 adds Core ML for Apple silicon, length-sorted batching, SMVE for multi-vector retrieval, and new models including mxbai-edge-colbert and papr-embed-code-1."
preview_image: /blog/fastembed-0.10.x/hero.jpg
social_preview_image: /blog/fastembed-0.10.x/preview/social_preview.jpg
date: 2026-12-14
author: Dylan Couzon, Anush, George Panchuk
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

**Apple GPU Support:** One extra argument runs batches on the Apple GPU, about 4x faster than on the CPU.

**Faster Batches:** Texts of similar length are batched together, up to a token budget per batch. Batches embed 1.6 to 2.2 times as fast as in 0.9.1 on Linux CPUs, NVIDIA GPUs, and Macs.

**Less Memory:** Batches need a quarter to half of the peak memory of 0.9.1.

**Multi-Vector Retrieval:** SMVE turns ColBERT-style token vectors into one sparse vector that Qdrant can search, and MUVERA now supports centering, which most late-interaction models newer than colbertv2.0 need.

**New Models:** mxbai-edge-colbert-v0-17m and papr-embed-code-1.

## Embeddings on the Apple GPU

![Illustration of a chip with a grid of cores](/blog/fastembed-0.10.x/section-1.png)

Until now, FastEmbed on a Mac ran on the CPU. Version 0.10 runs on the Apple GPU through Core ML, with nothing extra to install:

```python
from fastembed import TextEmbedding

model = TextEmbedding(
    "BAAI/bge-small-en-v1.5",
    providers=["CoreMLExecutionProvider"],
)
embeddings = list(model.embed(documents))
```

Text embedding models, rerankers, miniCOIL, CLIP, and ResNet-50 run on the GPU. Models without Core ML support warn and stay on the CPU.

Calls with fewer than 4 texts stay on the CPU, where they're already fast. So do texts longer than 512 tokens, unless you compile more lengths, for example `coreml_lengths=[64, 256, 512, 2048]`. Each length adds memory and load time.

On two Macs, with the benchmark set from the next section:

| Machine | Models | Batches vs CPU | Batches vs CPU, per model | Single queries vs CPU | Peak memory vs CPU (median) |
| --- | --- | --- | --- | --- | --- |
| Apple M2 Max | 19 | 4.4x faster | 1.8x to 6.4x | 0.9x | 4.8x |
| Apple M5 Ultra | 35 | 4.3x faster | 1.4x to 8.9x | 1.0x | 2.3x |

{{< chart id="fastembed-0.10/coreml-speedup" caption="Rerankers gain the most from Core ML." >}}

Long texts cut to 512 tokens gain the most, up to 16x for bge-small-en-v1.5 on the M5 Ultra. Core ML needs more memory than the CPU, but less than Sentence Transformers on the Apple GPU, which used 1.6 times as much on the M5 Ultra.

The first load compiles and caches the model, which takes a few seconds for a small model and about 30 seconds for a large one on an M2 Max. Later loads take 1 to 13 seconds.

## Faster Batches, Less Memory

![Illustration of bars sorted from shortest to longest](/blog/fastembed-0.10.x/section-2.png)

A batch is padded to its longest text, so one long document among short ones turns most of the work into padding. FastEmbed now sorts texts (and reranker pairs) by length before batching and returns the results in your order. Each batch holds about 2,048 padded tokens by default, so long documents run in small batches and a very long text gets its own. Change the budget with `max_batch_tokens`, or set it to 0 to turn it off.

We benchmarked 0.9.1 against 0.10 and Sentence Transformers 6.3 on about 60 models and 20 input types, synthetic and real: FiQA questions and documents, Wikipedia paragraphs in eight languages, long documents, photos, and document pages.

| Machine | Batches vs 0.9.1 | Peak memory vs 0.9.1 (median) | Batches vs Sentence Transformers |
| --- | --- | --- | --- |
| 22-core Intel Xeon, CPU | 2.2x faster | 0.24x | 1.3x faster |
| NVIDIA L4, CUDA | 2.0x faster | 0.29x of GPU memory | 1.8x faster |
| Apple M5 Ultra, CPU | 1.6x faster | 0.26x | 1.1x faster |
| Apple M2 Max, CPU | 1.9x faster | 0.37x | 0.8x |

{{< chart id="fastembed-0.10/speedup-real-text" caption="On real text, documents and multilingual paragraphs gain the most." >}}

Single queries are about as fast as in 0.9.1, and 2 to 3.8x faster than Sentence Transformers. On the M2 Max, FastEmbed misses some optimizations because Apple chips before the M4 expose their matrix units only to Apple's own library. On both Macs, Core ML makes batches about 4x faster still.

Long documents save the most. Some took tens of gigabytes in 0.9.1. A few examples from the same runs:

- On the L4, bge-small embeds 2,244 FiQA documents per second, up from 637 in 0.9.1.
- On the Xeon, SPLADE embeds FiQA documents 7.5 times faster, and its peak memory drops from 85 GB to 1.4 GB.
- On the Xeon, the static model constella-zero embeds batches 9.9 times faster than in 0.9.1, with a tenth of the memory.
- On an 8-core Xeon, 1,000 mixed-length texts took 74 seconds to embed with bge-small in 0.9.1, and 21 seconds with length sorting alone.
- On an M2 Max, reranking 1,000 documents with ms-marco-MiniLM-L-6-v2 went from 27 seconds to 5.

FastEmbed now releases ONNX Runtime's memory after calls on long texts or images, instead of holding its biggest batch until the process exits. In the pull request's test, a jina-embeddings-v2-base-en job on long texts held 865 MB afterward instead of 7.6 GB.

Image models decode large JPEGs at a reduced size when you pass file paths. 12 MP photos embed 1.4x to 1.8x faster, CLIP's peak memory on the CPU halves, and search rankings stay the same or almost the same.

Thread counts now fit the machine: one per physical core within Docker's CPU limits on Linux, and one per performance core on M1 to M4 chips. In a container pinned to 4 CPUs, bge-small embeds up to 9.8x faster than with 0.9.1's default threads, and `parallel=0` starts 4 workers instead of one for every CPU on the host.

## Multi-Vector Retrieval with SMVE

ColBERT-style models produce a vector per token, so search at scale needs a first stage that finds candidates for a MaxSim rerank. The new `SMVE` postprocessor turns the token vectors into one sparse vector for a Qdrant sparse index. On FiQA with colbertv2.0, its candidates held more of the exact top 10 than MUVERA's, and Qdrant searched them faster.

```python
from fastembed import LateInteractionTextEmbedding
from fastembed.postprocess import SMVE

model = LateInteractionTextEmbedding(
    "answerdotai/answerai-colbert-small-v1",
)

# Estimate the mean token vector from a sample of documents.
center = SMVE.compute_center(model.embed(documents[:500]))
smve = SMVE.from_multivector_model(model, center=center)

sparse_docs = [
    smve.process_document(vectors)
    for vectors in model.embed(documents)
]
query_vectors = next(model.query_embed("What is a bond ladder?"))
sparse_query = smve.process_query(query_vectors)
```

Most late-interaction models newer than colbertv2.0 produce anisotropic token vectors that crowd into a narrow cone, so SMVE maps them onto the same few sparse dimensions. Subtracting their mean, the center, spreads them out again. colbertv2.0 doesn't need one. MUVERA accepts a center now too, and needs it for the same models.

## New Models

![Illustration of connected points](/blog/fastembed-0.10.x/section-3.png)

**mixedbread-ai/mxbai-edge-colbert-v0-17m:** A 68 MB ColBERT model that reads up to 8,000 tokens.

**papr-ai/papr-embed-code-1-0.6b:** Papr's code embedding model, with a 1.12 GB int8 version. Queries need the instruction prefix from its model card. We tested it on code it never saw in [Does a Code-Tuned Embedding Model Pay Off?](/blog/papr-embed-code/).

## Upgrading from 0.9

Upgrade FastEmbed directly with `uv pip install -U fastembed`.

- FastEmbed 0.10 needs Python 3.11 or newer.
- BM42 now masks padding, so re-embed your BM42 documents. BM42 and constella-zero load new files, so offline setups need to download them once.
- Large JPEGs passed as file paths embed slightly differently, and photos with an EXIF orientation tag are now turned upright first, so their vectors change.
- Default thread counts and `parallel=0` follow the CPUs your process may use, such as a container's limit. Values you pass still take precedence.
- ONNX Runtime telemetry is off by default.

See the [release notes](https://github.com/qdrant/fastembed/releases/tag/v0.10.0) for everything else. Thanks to everyone who contributed.

## Engage

We would love to hear your thoughts on this release. If you have any questions or feedback, join our [Discord](https://discord.gg/qdrant) or create an issue on [GitHub](https://github.com/qdrant/fastembed/issues).
