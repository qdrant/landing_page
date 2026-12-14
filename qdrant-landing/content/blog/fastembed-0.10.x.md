---
title: "FastEmbed 0.10: Apple GPU Support and Faster Batches"
draft: false
slug: fastembed-0.10.x
short_description: "FastEmbed 0.10 runs on the Apple GPU, embeds batches up to twice as fast, and needs a fraction of the memory."
description: "FastEmbed 0.10 adds Core ML for Apple silicon, length-sorted batching, SMVE for multi-vector retrieval, and new models including mxbai-edge-colbert and papr-embed-code-1."
preview_image: /blog/fastembed-0.10.x/social_preview.jpg
social_preview_image: /blog/fastembed-0.10.x/social_preview.jpg
date: 2026-12-15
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

[**FastEmbed 0.10.0 is out!**](https://github.com/qdrant/fastembed/releases/tag/v0.10.0) Here are the main features:

**Apple GPU Support:** Pass one extra argument, and batches embed about 4 times faster than on the CPU, and up to 16 times faster for some models.

**Faster Batches:** Texts of similar length are batched together, up to a token budget per batch. Batches embed 1.6 to 2.2 times as fast as in 0.9.1 on Linux CPUs, NVIDIA GPUs, and Macs.

**Less Memory:** Batches need a quarter to half of the peak memory of 0.9.1, so long documents that used to take tens of gigabytes are now affordable.

**Multi-Vector Retrieval:** SMVE turns ColBERT-style token vectors into one sparse vector that Qdrant can search, and MUVERA now supports centering, which most late-interaction models newer than colbertv2.0 need.

**New Models:** mxbai-edge-colbert-v0-17m, a 68 MB ColBERT model, and papr-embed-code-1 for code search.

## Embeddings on the Apple GPU

![Illustration of a chip with a grid of cores](/blog/fastembed-0.10.x/section-1.png)

Until now, FastEmbed on a Mac ran on the CPU. Version 0.10 runs on the Apple GPU through Core ML. All you pass is the Core ML provider, and there's nothing extra to install.

```python
from fastembed import TextEmbedding

model = TextEmbedding(
    "BAAI/bge-small-en-v1.5",
    providers=["CoreMLExecutionProvider"],
)
embeddings = list(model.embed(documents))
```

Text embedding models, rerankers, the miniCOIL sparse model, and the CLIP and ResNet-50 image models run on the GPU. Models without Core ML support warn and stay on the CPU.

Core ML pays off on batches. Calls with fewer than 4 texts, such as single queries, run on the CPU, where they're already fast. By default, each model is compiled for texts of up to 64, 256, and 512 tokens, and longer texts run on the CPU. To run longer texts on the GPU as well, with models that read them, such as the jina-embeddings-v2 family, pass the lengths you need, for example `coreml_lengths=[64, 256, 512, 2048]`. Each length takes its own memory and load time.

We also ran Core ML on two Macs with the models and inputs of the benchmark in the next section, against FastEmbed 0.10 on the CPU:

| Machine | Models | Batches vs CPU | Batches vs CPU, per model | Single queries vs CPU | Peak memory vs CPU (median) |
| --- | --- | --- | --- | --- | --- |
| Apple M2 Max | 19 | 4.4x faster | 1.8x to 6.4x | 0.9x | 4.8x |
| Apple M5 Ultra | 35 | 4.3x faster | 1.4x to 8.9x | 1.0x | 2.3x |

By model type, rerankers gain the most:

![Core ML against the CPU on batches: rerankers are 6.0 times faster on an Apple M2 Max and 5.2 times on an M5 Ultra, text embedding models 4.5 times on both, and the CLIP and ResNet-50 image models 1.9 and 1.7 times.](/blog/fastembed-0.10.x/coreml-speedup.svg)

The gain is largest on long texts cut to the model's 512-token limit: up to 16 times faster, for bge-small-en-v1.5 on the M5 Ultra. Core ML needs more memory than the CPU, but less than Sentence Transformers on the Apple GPU, which used 1.6 times as much on the M5 Ultra.

The first load compiles the model for a few input lengths and caches it. On an M2 Max, that takes a few seconds for a small model and about 30 seconds for a large one, and later loads take 1 to 13 seconds.

## Faster Batches, Less Memory

![Illustration of bars sorted from shortest to longest](/blog/fastembed-0.10.x/section-2.png)

A batch is padded to its longest text, so one long document in a batch of short texts turns most of the work into padding. FastEmbed now sorts texts by length before batching and returns the results in your original order. Rerankers sort their query and document pairs the same way. Each batch also holds about 2,048 padded tokens by default, so long documents run in small batches instead of building gigabytes of activations, and a very long text gets a batch of its own. You can change the budget with `max_batch_tokens`, or set it to 0 to turn it off.

We benchmarked 0.9.1 against 0.10 and Sentence Transformers 6.3 on about 60 models and 20 input types, synthetic and real: FiQA questions and documents, Wikipedia paragraphs in eight languages, long documents, photos, and document pages.

| Machine | Batches vs 0.9.1 | Peak memory vs 0.9.1 (median) | Batches vs Sentence Transformers |
| --- | --- | --- | --- |
| 22-core Intel Xeon, CPU | 2.2x faster | 0.24x | 1.3x faster |
| NVIDIA L4, CUDA | 2.0x faster | 0.29x of GPU memory | 1.8x faster |
| Apple M5 Ultra, CPU | 1.6x faster | 0.26x | 1.1x faster |
| Apple M2 Max, CPU | 1.9x faster | 0.37x | 0.8x |

On real text, documents and multilingual paragraphs gain the most:

![FastEmbed 0.10 against 0.9.1 on the same machine, for batches of real text: FiQA documents are 5.0 times faster on an Intel Xeon, 3.4 times on an NVIDIA L4, 2.5 times on an Apple M5 Ultra, and 2.9 times on an Apple M2 Max. Wikipedia paragraphs in eight languages are 2.4 to 3.7 times faster, mixed lengths 1.8 to 2.7, short texts 1.6 to 1.9, long texts 1.1 to 1.7, and long documents in eight languages 1.0 to 1.6.](/blog/fastembed-0.10.x/speedup-real-text.svg)

Single queries stay about as fast as in 0.9.1, and 2 to 3.8 times faster than Sentence Transformers. Apple chips before the M4 expose their matrix units only to Apple's own library, so on the M2 Max FastEmbed misses some optimizations. On the M5 Ultra, FastEmbed is faster than Sentence Transformers on the CPU as well, and on both Macs, Core ML makes batches about 4 times faster still.

Long documents save the most. In 0.9.1, some of them took tens of gigabytes of memory, and 0.10 embeds them in a fraction of that.

A few examples from the same runs:

- On the L4, bge-small embeds 2,244 FiQA documents per second, up from 637 in 0.9.1.
- On the Xeon, SPLADE embeds FiQA documents 7.5 times faster, and its peak memory drops from 85 GB to 1.4 GB.
- On the Xeon, the static model constella-zero embeds batches 9.9 times faster than in 0.9.1, with a tenth of the memory.
- On an 8-core Xeon, 1,000 mixed-length texts took 74 seconds to embed with bge-small in 0.9.1, and 21 seconds with length sorting alone.
- On an M2 Max, reranking 1,000 documents with ms-marco-MiniLM-L-6-v2 went from 27 seconds to 5.

ONNX Runtime used to hold on to the memory of its biggest batch until the process exited. FastEmbed now releases it after calls on long texts or images. In the pull request that made this change, a jina-embeddings-v2-base-en job on long texts held 865 MB afterward instead of 7.6 GB.

Image models decode large JPEGs at a reduced size when you pass file paths, so 12 MP photos embed 1.4 to 1.8 times faster and CLIP's peak memory on the CPU drops by half, while search rankings stay the same or almost the same.

FastEmbed also picks a thread count that fits the machine: one thread per physical core within Docker's CPU limits on Linux, and one per performance core on M1 to M4 chips. In a container pinned to 4 CPUs, bge-small embeds up to 9.8 times faster than with the default threads of 0.9.1, and `parallel=0` starts 4 workers instead of one for every CPU on the host.

## Multi-Vector Retrieval with SMVE

ColBERT-style models produce a vector per token, so searching them at scale needs a first stage that finds candidates for a MaxSim rerank. The new `SMVE` postprocessor turns the token vectors into one sparse vector that a Qdrant sparse index can search. In our tests on FiQA with colbertv2.0, SMVE's candidates held more of the exact top 10 than MUVERA's, and Qdrant searched them faster.

```python
from fastembed import LateInteractionTextEmbedding
from fastembed.postprocess import SMVE

model = LateInteractionTextEmbedding("answerdotai/answerai-colbert-small-v1")

# the center is the mean token vector, and a sample of a few hundred documents is enough
center = SMVE.compute_center(model.embed(documents[:500]))
smve = SMVE.from_multivector_model(model, center=center)

sparse_docs = [smve.process_document(vectors) for vectors in model.embed(documents)]
sparse_query = smve.process_query(next(model.query_embed("What is a bond ladder?")))
```

Most late-interaction models newer than colbertv2.0 produce anisotropic token vectors: instead of spreading in every direction, they crowd into a narrow cone, so SMVE maps them all onto the same few sparse dimensions. Subtracting their mean, the center, spreads them out again. colbertv2.0, whose token vectors are already spread out, doesn't need one. MUVERA accepts a center now too, and needs it for the same models.

## New Models

![Illustration of connected points](/blog/fastembed-0.10.x/section-3.png)

**mixedbread-ai/mxbai-edge-colbert-v0-17m:** A 68 MB ColBERT model that reads up to 8,000 tokens.

**papr-ai/papr-embed-code-1-0.6b:** Papr's code embedding model, with a 1.12 GB int8 version alongside the full one. Queries need the instruction prefix from its model card. In [Does a Code-Tuned Embedding Model Pay Off?](/blog/papr-embed-code/), we tested it on code it never saw.

## Upgrading from 0.9

- FastEmbed 0.10 needs Python 3.11 or newer.
- BM42 now masks padding, so its document vectors change: re-embed your BM42 documents. BM42 and constella-zero load new files, so offline setups need to download them once.
- Large JPEGs passed as file paths embed slightly differently, and photos with an EXIF orientation tag are now turned upright first, so their vectors change.
- Default thread counts and `parallel=0` now follow the CPUs your process may use, such as a container's CPU limit, instead of every CPU on the host. Values you pass for `threads` and `parallel` still take precedence.
- ONNX Runtime telemetry is off by default.

For everything else in this release, see the [release notes](https://github.com/qdrant/fastembed/releases/tag/v0.10.0). Thanks to everyone who contributed to it.

## Engage

We would love to hear your thoughts on this release. If you have any questions or feedback, join our [Discord](https://discord.gg/qdrant) or create an issue on [GitHub](https://github.com/qdrant/fastembed/issues).
