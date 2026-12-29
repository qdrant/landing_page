---
title: "How to Choose a Chunking Strategy for RAG"
short_description: "Compare chunking strategies, choose a starting size and overlap, and test whether retrieval returns all required evidence."
description: "Compare fixed-size, recursive, and semantic chunking for RAG. Choose chunk size and overlap, then test whether Qdrant retrieves all required evidence."
author: Ewa Szyszka
date: 2026-11-12T00:00:00.000Z
draft: false
weight: 20
---

<link rel="stylesheet" href="/guides_data/chunking/figures.css">

# How to Choose a Chunking Strategy for RAG

Chunking splits a document into smaller passages that a search system can find individually. When you embed a whole document as one vector, that vector represents all its topics together. A short passage can be a better match for a specific question. Splitting also lets you embed documents that exceed the model's input limit.

In retrieval-augmented generation (RAG), the system uses the passages it finds to answer a question. A split can separate an instruction from its exception, leaving the system with only part of the answer.

## 1. Inspect Documents Before Chunking

The right chunking strategy depends on how your documents are structured and what you need to retrieve. Headings, paragraphs, and lists give you clues about what belongs together. A heading can tell you what "this setting" refers to, and a list can put an instruction next to its conditions. Read a few representative documents to see which of those cues survive in the text you plan to split. When the text has little visible structure, sentences and topic changes can help you find boundaries.

Extraction can erase those clues. A PDF parser can mix columns or detach a value from its label. Use optical character recognition (OCR) for scans and a layout-aware parser like [Docling](https://docling-project.github.io/docling/) when the position of text on the page carries meaning.

## 2. Choose a Chunking Strategy

### One Passage, Different Splits

The office handbook explains how to borrow the disco ball and what to do if you take it offsite.

> **Borrowing the disco ball**
>
> Book the disco ball in the shared office calendar. Collect it at reception and sign it out there.
>
> For offsite events, ask reception for the case. The disco ball must travel in its padded case.
>
> **Packing up**
>
> Return the remote to its pouch.

Splitting by paragraph gives you three chunks: the borrowing instructions, the transport instructions, and the reminder about the remote.

"How do I book the disco ball?" needs only the first paragraph. "How do I borrow the office disco ball for an offsite event?" also needs the instruction to take the padded case. One search can return the two passages as separate chunks.

<details class="chunking-details">
<summary>Read the Rest of the Disco Ball Handbook</summary>

**Setup**

Use the remote to choose a rotation speed. If you want everyone to see the slides, turn the disco ball off before you start the presentation.

**Photo booth**

The office photo booth has its own calendar. To borrow its backdrop, reserve a time and pick up the stand from reception.

**Returns**

Bring the disco ball back to reception on the next workday. If you took the padded case, return it with the ball.

</details>

### Compare Chunking Strategies

#### Fixed-Size and Sliding-Window Chunking

Fixed-size splitting cuts the text at a set length. We use 12-word chunks here, so the first chunk ends at "Collect it at" and "reception" starts the next chunk. With a **sliding window**, the second chunk starts four words earlier and keeps the entire pickup instruction together. Those four shared words are the **overlap**.

<picture class="chunking-strategy-comparison">
  <source media="(max-width: 600px)" srcset="/guides_data/chunking/strategy-comparison-windows.mobile.svg" width="360" height="435">
  <img src="/guides_data/chunking/strategy-comparison-windows.svg" alt="The handbook passage contains Borrowing (1–18), Transport (19–35), and Remote (36–41). Fixed 12-word chunks cover words 1–12, 13–24, 25–36, and 37–41. Sliding windows cover 1–12, 9–20, 17–28, 25–36, and 33–41; stripes mark the four words that neighboring windows share." width="880" height="446" loading="lazy">
</picture>

Fixed-size splitting is a useful baseline when the text has few reliable breaks. Overlap can keep an instruction whole, but both borrowing paragraphs still span several chunks.

#### Sentence, Paragraph, and Recursive Chunking

The "Packing up" heading already tells you where the handbook switches tasks. The two borrowing paragraphs are part of the same section. With a 24-word limit, they still need to go in separate chunks.

<picture class="chunking-strategy-comparison">
  <source media="(max-width: 600px)" srcset="/guides_data/chunking/strategy-comparison-structure.mobile.svg" width="360" height="468">
  <img src="/guides_data/chunking/strategy-comparison-structure.svg" alt="The handbook passage contains Borrowing (1–18), Transport (19–35), and Remote (36–41). Sentence chunks cover words 1–9, 10–18, 19–26, 27–35, and 36–41. Paragraph and recursive chunks both cover 1–18, 19–35, and 36–41: each paragraph fits the recursive 24-word cap, but the two borrowing paragraphs cannot be combined." width="880" height="480" loading="lazy">
</picture>

- **Sentence chunking** works when one statement can answer the question. Group neighboring sentences when they depend on each other.
- **Paragraph chunking** keeps each paragraph whole. Use it when the paragraph breaks still group related information after extraction.
- **Recursive chunking** starts with larger units, such as sections, and uses finer breaks when they exceed the size limit. Use it when some sections fit and others need to be split further.

#### Semantic and Agentic Chunking

**Semantic chunking** looks for topic changes in the text. One approach embeds neighboring sentences and starts a new chunk when their similarity falls below a threshold. In the disco ball handbook, that could put a break between packing the ball for travel and putting away the remote. The same approach can help with a long transcript where the speakers change topics without announcing the change.

Comparing sentences adds embedding work, and the threshold takes tuning. A gradual topic change can leave two subjects in one chunk. A sudden change in wording can separate a rule from its exception. Set a maximum chunk size and check the resulting boundaries on your documents.

**Agentic chunking** asks a language model to choose boundaries based on instructions you provide. In a runbook with several procedures and exceptions, you might ask the model to keep each procedure with its prerequisites and any exceptions that follow it. In the handbook, that means keeping the pickup steps with the requirement to use the padded case for offsite events.

The extra model call adds cost and time at ingestion. The model can also miss a dependency or propose a chunk that exceeds the embedding model's limit. Have it return source boundaries, then check that the chunks preserve the original text and fit the size limit. Compare retrieval against a simpler split to see whether the extra work pays off.

> **Semantic chunking vs. fixed-size chunking.** [Qu et al.](https://arxiv.org/abs/2410.13070) found inconsistent gains from semantic chunking over fixed sentence groups. Test both on your own questions under the same [text budget](#3-evaluate-retrieval-quality).

### How to Choose Chunk Size and Overlap

**Chunk size** limits the text in one chunk. The **retrieved-text budget** limits the total text you pass to the answering model. Choose a size that keeps a typical passage whole while leaving room in the budget for other relevant chunks.

A short document on one topic can be a single chunk if it fits the embedding model's input limit and the text budget. For longer documents with clear headings and paragraphs, start with recursive splitting and no overlap. Count the full text you embed with the model's tokenizer, including any title or heading you add.

If a boundary splits a sentence or separates closely related details, try enough overlap to keep them together. When the evidence falls into separate, self-contained passages, test whether one search returns them within the same text budget.

### Store the Chunk and Its Context

The transport paragraph starts with "For offsite events." Add the heading "Borrowing the disco ball" to the text you embed so the chunk identifies what the instructions apply to.

In Qdrant, store the original chunk text, page title, and section heading as separate fields in the point's [payload](/documentation/manage-data/payload/). Save the document ID and a source location, such as a page number or text offsets, so you can cite the passage or fetch the text around it.

## 3. Evaluate Retrieval Quality

Pick a few questions and mark the passages a complete answer needs. To compare strategies, split the same documents two ways and index the results in separate collections. Use the same embedding model, search settings, and text budget for both.

### Measure Retrieval With a Fixed Text Budget

We put fixed-size chunks from the handbook in one Qdrant collection and paragraph chunks in another. We ran the same query against both: "How do I borrow the office disco ball for an offsite event?"

Both searches found the pickup instructions. With fixed-size splitting, the chunk that says to use the padded case ranked fifth. Four 12-word chunks had already filled the 48-word limit. With paragraph splitting, the transport instructions ranked second and fit alongside the pickup instructions.

A question counts as having **full evidence** when the returned chunks cover every marked passage. Repeated words use budget each time they appear and count once toward evidence coverage.

<details class="chunking-details">
<summary>Run the evidence check in Python</summary>

Both strategies get up to 48 words of handbook text. We kept whole chunks in rank order and skipped any that would exceed that limit. We embedded the text without its headings using FastEmbed and all-MiniLM-L6-v2, then searched with in-memory Qdrant. The Python example checks the returned word positions against the passages we marked. Use the same counting unit for both sets of positions when you test your own documents.

{{< code-snippet path="/documentation/headless/snippets/chunking/evidence-check/" >}}

Output:

```text
Fixed-size chunks: missing transport instructions
Paragraph chunks: found all required passages
```

</details>

For a question that fails, check the chunks before changing the splitter.

- **The evidence crosses a boundary.** Try a different boundary or add overlap where a cut separates related text.
- **The right chunk ranks too low.** Check whether its text identifies the subject. Adding a section title to the embedding input can help when the chunk depends on that title.
- **The right chunk ranks well but does not fit the remaining text budget.** Try smaller chunks or a larger text budget.

If search finds the borrowing procedure and the transport instructions are in the next paragraph, you can fetch that paragraph after retrieval. Both paragraphs still count against the text budget.

### Chunking Strategy Benchmark in Qdrant

> We ran the benchmark on **Qdrant 1.20.0** using the 2024 State of the Union speech and 76 published synthetic questions with 95 labeled passages. All seven configurations share a 512-token text budget.

Recursive and semantic splitting recovered about the same share of labeled evidence on average. Recursive splitting returned **all** the labeled evidence more often and used fewer vectors.

| Strategy | Average recall | Questions with all evidence | Vectors |
| --- | ---: | ---: | ---: |
| Recursive | 87.05% | 84.21% | 99 |
| Semantic | 87.31% | 69.74% | 570 |

This result comes from one speech. Compare both measures on your own documents before choosing a splitter.

<details class="chunking-details">
<summary>Benchmark Results and Reproduction</summary>

We used Qdrant 1.20.0, the pinned all-MiniLM-L6-v2 embedding model, and exact cosine search. We kept whole chunks in rank order and skipped any that exceeded the remaining budget. The run did not deduplicate chunks or generate answers.

We set the semantic splitter's adjacent-sentence cosine similarity threshold to 0.5 before evaluating it. To estimate uncertainty, we resampled the same 76 questions with replacement 10,000 times and computed paired differences between configurations.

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

**Recall** measures how much labeled evidence comes back. **Precision** measures how much returned text matches the labels. **Overlap-aware IoU** compares retrieved and labeled positions while charging repeated text against the score.

Precision and IoU stay between 6.3% and 6.9% in every row. The budget allows much more text than the labeled passages cover, and the labels can omit other relevant text. Recall and full evidence better distinguish these configurations on the labeled questions.

The full-evidence difference was 14.5 percentage points for this question set, with a 95% confidence interval of 2.6 to 26.3 points. The recall intervals span zero for recursive versus semantic and for fixed 128 with versus without overlap.

For fixed 128, adding 32 tokens of overlap repeated about 9% of the returned source positions. The 192-token fixed split left 57 tokens of budget unused on average because another whole chunk could not fit.

[Download the experiment bundle](/guides_data/chunking/chunking-quality-experiment.zip). It contains the README, runners, dependency lockfiles, and saved results. After extracting it, run `python3 paired_bootstrap.py` to check the intervals or follow the README to rerun retrieval.

</details>

If you also compare generated answers, keep the model and prompt fixed and [check whether the retrieved text supports each answer](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/).

## 4. Improve Chunking Speed

Once retrieval works well, time each step from reading documents to indexing chunks. If parsing or embedding takes most of the time, changing the splitter will save little.

- **Splitting uses too much memory.** Process documents in batches and avoid copying text more than necessary.
- **Semantic splitting spends most of its time embedding sentences.** Embed sentences in batches. Reuse those embeddings when testing a different similarity threshold.

Compare elapsed time and peak memory on the same documents. Keep the tokenizer, overlap, and counting units fixed. If an optimization changes the chunks, rerun the retrieval check before adopting it.

## Images, Audio, and Video

Chunking also affects what search can find in images, audio, and video. A chart may need its axes and legend to make sense. A clip may need to capture an action from start to finish.

- **Images and PDFs:** Use extracted text when it preserves the meaning. If the answer depends on layout, try [retrieving page images](/documentation/tutorials-search-engineering/pdf-retrieval-at-scale/). Keep page IDs so you can cite what you find.
- **Speech:** Split the transcript at complete thoughts or speaker turns. Keep timestamps so you can check the words against the recording.
- **Video and other audio:** Keep the action or sound together in a clip that fits the model's duration limit. A still frame can miss movement that matters to the answer.

When testing these splits, keep the number of images or total clip duration fixed. Check whether search found the right page or time interval before evaluating the answer.

## Conclusion

Chunking shapes the answer before the model starts writing. Each split determines what an embedding represents and what text search can bring back. A chunk that loses a condition can lead to an answer that sounds right and misses a required step.

For the disco ball, the pickup instructions get you to reception. The transport instructions get the ball to the party in its padded case. One vector for the entire handbook represents those instructions alongside setup, returns, and even the photo booth. A vector for the transport paragraph can match a question about the padded case more closely. Ask real questions, [check which passages come back](#3-evaluate-retrieval-quality), and keep the simplest split that gives the model the evidence it needs.

## Frameworks and Further Reading

- **Build a baseline.** For text with clear headings and paragraphs, try a [recursive splitter with token-aware counting](https://docs.langchain.com/oss/python/integrations/splitters/split_by_token). Check the final text with your embedding model's tokenizer, including any headings you add.
- **Fetch more context after a match.** With [parent-child retrieval](https://reference.langchain.com/python/langchain-classic/retrievers/parent_document_retriever/ParentDocumentRetriever), search small chunks and then fetch the section they came from. In the handbook, a match on pickup could bring back the whole borrowing section, including the transport instructions. Count the expanded section against your text budget.
- **Give the embedding model more context.** [Late chunking](https://arxiv.org/abs/2409.04701) processes a longer passage with the model before forming vectors for individual chunks. This lets each chunk vector reflect surrounding text. It requires a model that can process the longer input and expose token-level representations.
