---
title: "How to Choose a Chunking Strategy"
short_description: "Inspect your documents, choose chunk boundaries, evaluate retrieved evidence, and then improve ingestion speed."
description: "Choose a chunking strategy for RAG, compare chunk size and overlap, and evaluate retrieval quality with a reproducible Qdrant experiment."
author: Ewa Szyszka
date: 2026-11-12T00:00:00.000Z
draft: false
weight: 20
---

<link rel="stylesheet" href="/guides_data/chunking/figures.css">

# How to Choose a Chunking Strategy

Chunking for RAG divides documents into passages that can be embedded and retrieved independently. Useful chunks fit the embedding model's token limit, keep related evidence together, and retain source identifiers for citations. A short document may already fit these requirements; a long document covering several topics usually needs smaller retrieval units.

The difficult part is deciding what belongs together. An export procedure might say how to download an archive, then explain that linked files must be downloaded separately. A split that separates those passages can leave retrieval with an incomplete procedure.

Start with document structure and a simple splitter. Check whether retrieval preserves the evidence needed to answer your questions, then optimize ingestion speed.

{{< island path="documentation/headless/chunking/decision-flow" ratio="16/9" >}}
![Four connected steps: inspect sources, choose boundaries, evaluate chunk quality, and speed up chunking.](/guides_data/chunking/decision-flow.svg)
{{< /island >}}

## 1. Inspect Your Documents

Check a sample of extracted text against its source before choosing a splitter. Preserve headings, paragraphs, lists, tables, and code blocks where they carry meaning. Remove repeated headers and footers, and look for broken reading order or line wrapping that creates false paragraph boundaries.

For text-heavy PDFs, extract the existing text. Use OCR for scans, or a layout-aware parser such as [Docling](https://docling-project.github.io/docling/) or a vision-language model when extraction must preserve tables and labels. Verify uncertain text and numbers against the original. Chunking cannot repair a missing condition or an amount attached to the wrong label.

Retain document IDs, section titles, and page or source offsets so a retrieved passage can be traced back to its context. The [images, audio, and video section](#images-audio-and-video) covers sources where text extraction alone loses evidence.

## 2. Choose Meaningful Boundaries

Choose boundaries that keep an answer with its conditions. Start with document structure, then split oversized sections; combine methods when needed, such as grouping sentences with overlap.

### Chunk Size and Overlap

Every embedding model accepts a maximum number of **tokens** per input, called its token limit. Tokens are the subword pieces that the model's own tokenizer produces, so one word can take several tokens, and the same text can have a different count under a different model. Input beyond the limit is truncated or rejected, depending on the model or API. For example, all-MiniLM-L6-v2 truncates input beyond 256 tokens.

Set the size cap with that tokenizer, including any titles or context added to each chunk. Characters, words, and sentences are useful splitting units, but they do not enforce a token limit.

Overlap repeats source text between adjacent chunks. A 400-token window with 40-token overlap advances by 360 tokens. This can preserve context across a boundary, but it increases embedding work and storage. Repeated passages can also occupy several retrieval slots, so retain source offsets to merge duplicate evidence when assembling an answer.

Chunk size and the **retrieved-text budget** are separate settings. The first limits an individual chunk; the second limits all text passed to the answering model. Compare strategies under the same retrieved-text budget so larger chunks do not receive an automatic advantage.

### One Passage, Different Splits

Consider this short handbook excerpt:

> **Export**
>
> A complete export includes settings, documents, and attached files. Pause edits, export the project, and check the archive.
>
> Linked files appear as references in the archive. Download linked files separately before sharing a full copy.
>
> **Billing**
>
> Open Billing to find your invoices.

The question "How do I share a complete export?" needs both the archive procedure and the linked-file exception. Retrieving only the first paragraph leaves out a required step; the billing paragraph adds no evidence for that question.

### Compare the Strategies

Each bar represents one chunk of that same passage. All three comparisons use the same **41-word scale**, excluding headings: the procedure occupies words **1–18**, the linked-file exception **19–35**, and Billing **36–41**. These word counts make boundaries visible; they are not model-token limits or retrieval scores.

#### Windows: What Does Overlap Recover?

A fixed window cuts wherever its length runs out. Adding overlap shifts the next window back, giving it some of the previous chunk's context. The red spans mark exactly which words are repeated.

<picture class="chunking-strategy-comparison">
  <source media="(max-width: 600px)" srcset="/guides_data/chunking/strategy-comparison-windows.mobile.svg" width="360" height="435">
  <img src="/guides_data/chunking/strategy-comparison-windows.svg" alt="Fixed 12-word chunks cover words 1–12, 13–24, 25–36, and 37–41. Sliding windows cover 1–12, 9–20, 17–28, 25–36, and 33–41; red spans mark the four words that neighboring windows share." width="880" height="446" loading="lazy">
</picture>

- **Fixed chunking:** A cheap, predictable baseline when structure is unreliable, such as OCR output with no headings. Here, the first cut falls inside "Pause edits, export the project..." at word 12. A character or word cap still needs a tokenizer check before embedding.
- **Sliding-window chunking:** Reach for it when answers often straddle a boundary and you can afford repeated text. These 12-word windows advance by 8 words, so the overlap carries nearby context across cuts, but it repeats embedding work and retrieved text. No window contains the complete 35-word Export section, so overlap helps only when it is wide enough. A sentence-window retriever works differently: it can embed sentences and expand to stored neighbors after retrieval.

#### Structure: Which Boundaries Already Exist?

Sentences and paragraphs offer natural stopping points. In this passage, paragraph boundaries keep each pair of related sentences together, but still separate the export procedure from its exception. Recursive splitting adds a size cap to this structural approach.

<picture class="chunking-strategy-comparison">
  <source media="(max-width: 600px)" srcset="/guides_data/chunking/strategy-comparison-structure.mobile.svg" width="360" height="468">
  <img src="/guides_data/chunking/strategy-comparison-structure.svg" alt="Sentence chunks cover words 1–9, 10–18, 19–26, 27–35, and 36–41. Paragraph and recursive chunks both cover 1–18, 19–35, and 36–41: each paragraph fits the recursive 24-word cap, but the two Export paragraphs cannot be combined." width="880" height="480" loading="lazy">
</picture>

- **Sentence chunking:** Choose it when answers are single statements that stand alone, such as FAQ entries or policy lines. Keep complete statements, individually or packed under a cap. The example uses five separate sentences; grouping the two linked-file sentences would keep the reference and download instruction together. Check abbreviations, dependencies between sentences, and sentences too long for the cap.
- **Paragraph chunking:** Best when the author's grouping survives extraction, as in handbooks, documentation, and articles. The three chunks contain 18, 17, and 6 words. Split oversized paragraphs, and check for false boundaries caused by PDF line wrapping.
- **Recursive chunking:** A good starting point for structured prose with uneven lengths. Try coarse separators first, then subdivide oversized pieces and pack within the cap. This example processes each heading's section separately, so Billing stays separate. At 24 words, the Export paragraphs cannot be combined either. Larger paragraphs need finer separators; recursive splitting can still cut sentences or separate related evidence.

#### Models: Can a Boundary Follow the Topic?

Both illustrated model-based choices keep Export together and separate Billing. The bars match, but the decision rules differ. These are **scripted examples**, not outputs from a model run; an actual model or threshold could split the linked-file exception from the procedure.

<picture class="chunking-strategy-comparison">
  <source media="(max-width: 600px)" srcset="/guides_data/chunking/strategy-comparison-models.mobile.svg" width="360" height="360">
  <img src="/guides_data/chunking/strategy-comparison-models.svg" alt="Illustrative semantic and scripted agentic choices both keep Export words 1–35 together and Billing words 36–41 separate. Matching spans do not mean matching decision rules or prove better retrieval." width="880" height="368" loading="lazy">
</picture>

- **Semantic chunking:** Try it when structural rules repeatedly combine unrelated material, as in transcripts or long unformatted text. It compares sentence or passage embeddings for topic changes. This adds embedding work, and similarity guarantees neither complete evidence nor a valid chunk length, so inspect the boundaries and enforce a size cap independently.
- **Agentic chunking:** Worth it when failed splits need interpretation beyond structure or similarity and you can budget for model cost and latency. An LLM chooses the boundaries, and it must receive the exception to account for it. Preserve source wording, validate boundaries, and provide fallbacks for invalid responses. An agent searching a knowledge base can use any chunking method.

> **Aside: semantic vs. fixed-size chunking.** [Qu et al.](https://arxiv.org/abs/2410.13070) found inconsistent gains from semantic chunking over fixed sentence groups, so test whether its extra embedding work improves retrieval on your questions, under the same [retrieved-text budget](#3-evaluate-chunk-quality). For the export question, check the combined evidence returned: it needs both the procedure and the exception, whether they arrive in one chunk or several.

## 3. Evaluate Chunk Quality

The choice of chunk size, chunk boundary, and chunk overlap can affect retrieval performance. Hold documents, questions, models, search settings, and the retrieved-text budget fixed while changing one choice at a time. Equal result counts do not provide equal evidence budgets.

This script runs one small comparison on the export passage from earlier. It splits the passage two ways, stores each split in an in-memory Qdrant collection, retrieves for the export question with the same 30-word budget, and prints the required evidence that is missing. Install `qdrant-client` and `fastembed`, then replace the three passages and the question with your own text and labeled evidence to check your data.

```python
from fastembed import TextEmbedding
from qdrant_client import QdrantClient, models

PROCEDURE = "A complete export includes settings, documents, and attached files. Pause edits, export the project, and check the archive."
EXCEPTION = "Linked files appear as references in the archive. Download linked files separately before sharing a full copy."
BILLING = "Open Billing to find your invoices."
QUESTION = "How do I share a complete export?"
BUDGET = 30  # words of retrieved text, the same for every split

words = f"{PROCEDURE} {EXCEPTION} {BILLING}".split()
n1, n2 = len(PROCEDURE.split()), len(EXCEPTION.split())
required = {"procedure": range(0, n1), "exception": range(n1, n1 + n2)}

# Each chunk is a (start, end) range of word positions in the source.
splits = {
    "fixed 12 words": [(i, min(i + 12, len(words))) for i in range(0, len(words), 12)],
    "paragraphs": [(0, n1), (n1, n1 + n2), (n1 + n2, len(words))],
}

model = TextEmbedding("sentence-transformers/all-MiniLM-L6-v2")
client = QdrantClient(":memory:")
query = next(iter(model.embed([QUESTION])))

for name, spans in splits.items():
    texts = [" ".join(words[a:b]) for a, b in spans]
    client.create_collection(
        name, vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE)
    )
    client.upload_collection(
        name,
        vectors=list(model.embed(texts)),
        payload=[{"start": a, "end": b} for a, b in spans],
    )
    hits = client.query_points(name, query=query, limit=len(spans)).points

    kept, used = set(), 0
    for hit in hits:  # fill the budget with whole chunks, best match first
        start, end = hit.payload["start"], hit.payload["end"]
        if used + end - start <= BUDGET:
            kept.update(range(start, end))
            used += end - start

    print(f"{name}: {used} of {BUDGET} words retrieved")
    for label, positions in required.items():
        missing = [words[i] for i in positions if i not in kept]
        print(f"  {label}: {'complete' if not missing else 'missing ' + ' '.join(missing)}")
```

The script prints:

```text
fixed 12 words: 29 of 30 words retrieved
  procedure: missing the project, and check the archive.
  exception: missing Linked files appear as references in
paragraphs: 24 of 30 words retrieved
  procedure: complete
  exception: missing Linked files appear as references in the archive. Download linked files separately before sharing a full copy.
```

Neither split retrieves both pieces of evidence. The fixed windows cut through both passages, so each required span loses words. The paragraph chunks keep the procedure whole, but the 17-word exception no longer fits after it, so the budget fills with the short Billing paragraph instead. A budget of 40 words retrieves both required spans with either split, so the fix here is a larger budget, not a more elaborate splitter. The experiment in the next section applies the same evaluation to a real document against a real Qdrant server.

### Measure the Evidence Retrieved

Label relevant **source spans**, independently of chunk IDs, and measure:

- **Recall:** How much labeled evidence was retrieved?
- **Precision:** How much retrieved text was labeled relevant?
- **Overlap-aware IoU:** How much do retrieved and relevant source positions overlap, while charging repeated text against the score?

Count source-token positions, not matching words. Repeated passages consume budget but earn relevance credit once. Inspect low-scoring queries for missing conditions, unrelated text, and duplicated evidence. Rank-based metrics such as MRR and nDCG are also useful, but map relevance back to stable source evidence when changing splits.

For the export question, label both the procedure and the separate-download instruction as required evidence. A hit on the procedure alone is incomplete. Check the combined retrieved text, because the evidence can arrive in more than one chunk.

### A Small Qdrant Experiment

To demonstrate this evaluation on a separate dataset, we ran **Qdrant 1.20.0** on State of the Union 2024: one speech, **76 published synthetic questions**, and 95 labeled excerpts. Every configuration used the same pinned all-MiniLM-L6-v2 model, exact cosine search, and a **512-token retrieved-text budget**. Ranked chunks were kept whole; chunks that did not fit were skipped. No deduplication or answer generation was applied.

Caps and overlap are source WordPiece counts; chunks can be shorter than the cap. Scores and actual returned token counts are means across the 76 questions.

| Method: cap/overlap | Vectors | Recall | Precision | IoU | Full evidence | Returned tokens |
| --- | --- | --- | --- | --- | --- | --- |
| Fixed 64/0 | 167 | 87.48% | 6.78% | 6.71% | 68.42% | 511.9 |
| Fixed 128/0 | 84 | 83.85% | 6.70% | 6.67% | 75.00% | 512.0 |
| Fixed 128/32 | 111 | 88.55% | 6.80% | 6.75% | 81.58% | 512.0 |
| Fixed 192/0 | 56 | 79.79% | 6.84% | 6.82% | 72.37% | 455.0 |
| Sentence 128/0 | 93 | 81.52% | 6.40% | 6.33% | 73.68% | 484.0 |
| Recursive 128/0 | 99 | 87.05% | 6.85% | 6.82% | 84.21% | 498.6 |
| Semantic 128/0 | 570 | 87.31% | 6.41% | 6.34% | 69.74% | 511.7 |

**Full evidence** is the share of questions where every labeled source token was retrieved. Precision and IoU stay between 6.3% and 6.9% in every row, because a 512-token budget returns far more text than the labeled excerpts, so they barely separate the configurations. Use recall and full evidence to compare them.

With 76 questions, most gaps between rows are within noise. A paired bootstrap over the questions (10,000 resamples, 95% intervals) gives these differences. A 32-token overlap on fixed 128 changed recall by +4.7 points, from -3.3 to +13.0, so the data do not separate it from no overlap. Recursive and semantic splitting differ by +0.3 points of recall, from -6.9 to +8.0. The clearer result is full evidence: recursive 128/0 retrieved all labeled evidence for 84.21% of questions and semantic 128/0 for 69.74%, a 14.5-point gap from 2.6 to 26.3 points, and recursive splitting needed 99 vectors against 570.

Read the table as a guide to what to change next, not as a ranking. If retrieval misses evidence, check first whether the cap fits the budget: fixed 192/0 returned only 455 of the 512 tokens on average. Then try structure-aware splitting before overlap or semantic boundaries, and try semantic splitting only when your boundaries keep mixing topics, using an adjacent-sentence similarity threshold fixed before you evaluate, as here at 0.5. Overlap has a measurable cost: **9.21%** of the source-token positions retrieved at fixed 128/32 were duplicates.

After each change, read the lowest-scoring questions and decide whether evidence is missing, mixed with unrelated text, or repeated. These results describe one speech and these configurations, and the published excerpt labels can omit valid alternative evidence, so use them as a pattern to test on your own questions, not as a general winner.

To rerun it, follow the [README](https://github.com/qdrant/examples/blob/fce06dc75cf9879fd04f0c43fb6b0cd2188cb97c/chunking-quality-experiment/README.md) in `qdrant/examples` at revision `fce06dc`. It starts a pinned Qdrant container and runs `run.py`, which downloads the inputs and writes the results. You can also read the saved [result table](https://github.com/qdrant/examples/blob/fce06dc75cf9879fd04f0c43fb6b0cd2188cb97c/chunking-quality-experiment/results/summary.csv) and [run metadata](https://github.com/qdrant/examples/blob/fce06dc75cf9879fd04f0c43fb6b0cd2188cb97c/chunking-quality-experiment/results/run-metadata.json).

### Check Answers Separately

Freeze the answering model, prompt, and evaluator when comparing chunkers. [Ragas faithfulness](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/) checks support in retrieved context; [factual correctness](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/factual_correctness/) compares the answer with a reference. Test unanswerable questions separately. Neither a supported answer nor a retrieval hit alone proves that every required condition survived.

## 4. Speed Up Chunking

Once retrieval quality is acceptable, time parsing/OCR, token counting, splitting, embedding, and indexing separately. Optimize the stage that dominates ingestion.

- **Avoid repeated work.** Reuse tokenizers and bound the token-count cache. Batch enough work to outweigh multiprocessing overhead.
- **Reduce searching and copying.** Specialized delimiter searches and borrowed slices can reduce splitting work; materializing Python strings still costs time.
- **Control memory and inference.** Consume streams incrementally. Batch sentence embeddings for semantic chunking and reuse them across threshold experiments.

Compare throughput with the same input, counting units, overlap, tokenizer work, and output consumption. Chunk's [benchmark harness](https://github.com/feyninc/chunk/tree/main/benches), for example, excludes input loading. Record elapsed time, peak memory, source coverage, and token lengths. Recheck retrieval quality after an optimization that changes boundaries.

## Images, Audio, and Video

The same evidence-preservation question applies to other media, but the retrieval unit and its limits change:

- **Images and visually rich PDFs:** Use structured text when it preserves meaning. If layout carries evidence, test page-image retrieval with [ColPali or ColQwen](/documentation/tutorials-search-engineering/pdf-retrieval-at-scale/). Keep page IDs, and retain axes, legends, and captions when cropping figures.
- **Speech:** Transcribe recordings into complete thoughts or related speaker turns, retaining timestamps. Check recognition errors against the recording. The [audio demo](/guides_data/chunking/media-demo/?view=audio) includes raw transcript and boundary errors to inspect.
- **Video and non-speech audio:** Keep each action or sound event within a segment that fits the model's duration limit. Still frames can miss motion. The [video demo](/guides_data/chunking/media-demo/?view=video) shows fixed time windows; [reproduce both demos](https://github.com/qdrant/landing_page/blob/cde19a22187d8258ce9dd1b06d9c1f4f354262c2/qdrant-landing/content/documentation/headless/chunking/media-demo/README.md).

Choose benchmarks for the failure you need to measure: [DocVQA](https://www.docvqa.org/datasets/docvqa) and [MP-DocVQA](https://github.com/rubenpt91/MP-DocVQA-Framework) for document QA, [DocLayNet](https://github.com/DS4SD/DocLayNet) for layout regions, and [ViDoSeek](https://github.com/Alibaba-NLP/ViDoRAG) for document-page retrieval. For temporal evidence, use [AVHaystacks](https://schowdhury671.github.io/magnet_project/) or [CASTELLA](https://dcase.community/challenge2026/task-audio-moment-retrieval-from-long-audio); [ActivityNet-QA](https://github.com/MILVLG/activitynet-qa) evaluates video answers. QA accuracy alone does not establish correct chunk boundaries. Hold image or duration budgets fixed, and score retrieved evidence separately from answers.

## Conclusion

Start with a simple splitter suited to your document structure, enforce the embedding model's token limit, and retain source IDs. Inspect failed questions before adding overlap, semantic boundaries, or an LLM: choose the change that addresses the missing evidence, then compare its quality and ingestion cost under the same settings.

Return to the export question. Did the new split retrieve both the archive procedure and the linked-file exception within the same text budget? Did it avoid wasting that budget on Billing or repeated passages? Apply the [same evaluation](#3-evaluate-chunk-quality) to representative questions from your own collection, check the resulting answers, and optimize speed once the evidence is complete enough for your needs.

## Frameworks and Further Reading

### One Starting Tool

Start with LangChain's [recursive text splitter](https://docs.langchain.com/oss/python/integrations/splitters/recursive_text_splitter), with [token-aware counting](https://docs.langchain.com/oss/python/integrations/splitters/split_by_token) from your embedding model's tokenizer. It tries paragraph breaks first and then finer separators, so it keeps related text together when it fits, it enforces the token limit, and it supports overlap. Switch only when a failed question shows what the splits are missing, and use the reading list for alternatives.

### Further Reading

Each link below helps with one decision after you have a first splitter running:

- [Is Semantic Chunking Worth the Computational Cost?](https://arxiv.org/abs/2410.13070): Decide whether semantic splitting is worth its extra embedding work, using the comparison with fixed-size chunking.
- [Clever Chunking Methods Aren't (Always) Worth the Effort](https://mburaksayici.com/blog/2025/11/08/not-all-clever-chunking-methods-always-worth-it.html): Check whether a simple splitter is enough before you adopt a more elaborate one.
- [Visualizing Chunking Impacts in Agentic RAG, Part 1](https://towardsdev.com/visualizing-chunking-impacts-in-agentic-rag-with-agno-qdrant-ragas-and-llamaindex-part-1-7fe1ee31f5a5): Follow a pipeline that compares chunkers with Agno, Qdrant, Ragas, and LlamaIndex.
- [Greg Kamradt's five-level text-splitting walkthrough](https://www.youtube.com/watch?v=8OJC21T2SL4): Watch the splitters, from simple character splits to semantic and agentic chunking, applied to the same text.
- [You want to chunk really fast?](https://usefeyn.com/blog/you-want-to-chunk-really-fast/): Find where chunking time goes when ingestion speed becomes the bottleneck.
