---
draft: false
title: "Rethink Reranking"
short_description: "Fuse, rescore, and apply business rules inside the Qdrant query, then give your reranker only the judgment calls."
description: "Run every ranking stage your query can carry inside Qdrant: hybrid retrieval, fusion, rescoring, and business rules. Then pay for a reranking model only where it measurably beats a tuned query. The use cases show how search teams move each ranking job into the query."
preview_image: /blog/rethink-reranking/preview/social_preview.jpg
social_preview_image: /blog/rethink-reranking/preview/social_preview.jpg
date: 2026-11-30T00:00:00.000Z
author: Meina Ghafouri
featured: false
tags:
  - reranking
  - hybrid search
  - reranker
  - reciprocal rank fusion
  - rescoring
  - cross-encoder
---

Run every ranking stage your query can carry inside Qdrant, and pay for an external model only where it measurably beats a tuned query.

## What Does It Take to Put the Right Answer First?

Picture a clinician searching a hospital's drug-label library for "paracetamol dose for a 4-year-old." Getting the dosing table to the top is a combination therapy of exact wording, meaning, label rules, and judgment, and each one interacts with the others:

- **Match the words.** Drug names are exact. Celebrex and Celexa look and sound alike but are different drugs (an anti-inflammatory and an antidepressant), so a near-spelling is a wrong answer.
- **Match the meaning.** The US label for the same drug says "acetaminophen" where the clinician typed "paracetamol."
- **Follow the rules.** Only the current label version counts, and only its pediatric section.
- **Put the best answer first.** The dosing table for ages 2 to 11 belongs above the general warnings, even though both mention the drug.

![The clinician's query is matched by words and by meaning, filtered by the label rules, then ordered so the dosing table comes first](/blog/rethink-reranking/clinician-four-jobs.svg)

*The clinician's query, matched by words and by meaning, filtered by the label rules, then ordered so the dosing table comes first.*

Keyword search alone misses the label that says "acetaminophen," and vector search alone can rank Celexa right next to Celebrex. So most search teams run both, often with a database for filters and code that merges the results of each. Then a reranking model orders the merged list, and it can reorder only the list it's given. The right label has to make the list before any model can put it first.

Qdrant [runs these jobs as stages inside the query](/documentation/search/hybrid-queries/): keyword and vector retrieval side by side, filters at every stage, fusion by rank or by score, then rescoring and formula boosts such as favoring the latest guidance. Qdrant prepares the candidates stage by stage, and a reranker, if you keep one, scores the strongest ones that come out the other end and makes the final call on their order.

## Where Should Your Reranker Budget Go?

Most teams add a reranker after a benchmark shows it helps, and that's a fair reason. Look closer, though, and much of the model's work is sorting: putting the current, in-stock, in-policy results first.

1. **Sort exact from similar.** Let filters decide which results qualify, then let vectors rank them by closeness to the request. Put prices, label versions, locations, and stock in payload filters (filters on each item's stored metadata): an exact rule deserves an exact filter.
2. **Make a tuned query the bar to beat.** [Tune fusion first](/documentation/search-tuning/how-to-tune-hybrid-search/), and keep a reranker only if its gain holds on held-out queries. [Pick the Trade Your Budget Can Carry](#fuse-rescore-or-rerank-pick-the-trade-your-budget-can-carry) walks through the experiment.
3. **Before you add a model, try it as a rescoring vector or a formula.** If a model still wins, it runs after Qdrant's stages and scores the short list.
4. **Find your reranker's job in the following table.** Each row links to the scenario where a team moves that job into the query.

| If Your Team | Scenario | Business Impact |
|---|---|---|
| Runs a keyword engine, a filter database, or both beside a vector store | [Put the Best Fit First Across Keyword and Vector Matches](#put-the-best-fit-first-across-keyword-and-vector-matches) | **Every retriever runs inside the query.** Each extra engine's license, hosting, and sync work come off the bill. |
| Keeps several vectors per item, or loses rare matches | [Bring Long-Tail Matches to Page One](#bring-long-tail-matches-to-page-one) | **Every match reaches the ranking.** Your team defines every representation inside the query. |
| Ranks by price, stock, or shopper preference | [Ship Each A/B Test as a Formula Change](#ship-each-ab-test-as-a-formula-change) | **Each A/B variant is a formula change.** Engineers ship each test as an edit to the request. |
| Keeps its own trained ranker | [Hand Your Model a Short List of the Strongest Candidates](#hand-your-model-a-short-list-of-the-strongest-candidates) | **Inference spend follows the candidates you send.** Your model scores the short list. |
| Must keep full precision | [Serve Regulated Data from Full-Precision Vectors](#serve-regulated-data-from-full-precision-vectors) | **RAM goes to the vectors read first.** The rest of the data sits on disk. |

> **GlassDollar** migrated from Elasticsearch, and its infrastructure costs dropped to roughly 60% of the previous setup's costs. The team also removed its keyword-specific workarounds. [Read the GlassDollar case study](/blog/case-study-glassdollar/)

Your reranker budget goes to the judgment calls that a tuned query leaves open on your own held-out queries, and the sorting that made up much of the model's work moves into the query.

## How Search Teams Move Each Ranking Job into Qdrant

Each of the following scenarios matches a table row and shows one version of the many-system setup and how a team moves that row's job into Qdrant. The scenarios follow the query's stages (fusion, rescoring, formula, and your model) and end on storage.

### Put the Best Fit First Across Keyword and Vector Matches

A recruiter searches "senior Rust engineer, Berlin." Keyword search knows Rust is a language, vectors know a systems programmer fits, and merge code decides who wins.

App engineers tune keyword scoring, and data scientists tune the vectors.

![Today, two engines merge in code; in the Qdrant query, BM25 and dense retrieval fuse](/blog/rethink-reranking/merge-engines.svg)

*Two engines merged in code, next to BM25 and dense retrieval fused in the Qdrant query.*

Run BM25 (the standard keyword-scoring function) and dense vectors as prefetches in [the query](/documentation/search/hybrid-queries/), fuse them with Reciprocal Rank Fusion (RRF) or [Distribution-Based Score Fusion (DBSF)](/documentation/search-tuning/how-to-tune-hybrid-search/), and filter at each stage.

> **Himalayas** moved from Algolia and Elasticsearch to hybrid search with payload filters. Qdrant now serves more than 25 million requests a month at around 30 ms median, and recent retrieval improvements raised recall by about 19 percentage points. [Read the Himalayas case study](/blog/case-study-himalayas/)

The recruiter sees the Berlin Rust engineer first, and the merge code that the two teams maintained becomes fusion settings they tune together in the query.

### Bring Long-Tail Matches to Page One

An analyst's research agent searches for a company by its German name and expects the English record. A German trading name is a rare and unique match. The record carries embeddings from the data scientists and a list of trading names from the app engineers.

![Today, code queries each vector and merges the results; in Qdrant, named vectors feed a rescoring query](/blog/rethink-reranking/several-representations.svg)

*Today, code merges the results of each vector. Qdrant rescores with a named vector in the query.*

Store each representation as a named vector, prefetch each one filtered and unfiltered, then [rescore with a larger vector than the prefetch used, or with a multivector](/documentation/tutorials-basics/reranking-hybrid-search/). Qdrant searches only the matching items in a filtered prefetch, so rare and unique matches still reach the rescoring. Add a [per-element index](/documentation/search/text-search/full-text-search/#score-elements-of-an-array-separately) on the trading names to rank the record by its best-matching name.

> **Tripadvisor** runs multimodal search across more than a billion pieces of user-generated content about hotels, restaurants, and traveler behavior, in text and images. [Read the Tripadvisor case study](/blog/case-study-tripadvisor/)

From the German name alone, the research agent puts the English record on page one, so the analyst's long-tail searches reach the right company.

### Ship Each A/B Test as a Formula Change

A returning shopper wears a size 38 and buys the same two brands every season. Merchandising wants to test how much each signal counts.

The formula holds merchandising's boosts and the weights that data scientists learn from clicks.

![Ranking by similarity alone, next to ranking with business rules inside the score](/blog/rethink-reranking/business-rules.svg)

*Ranking by similarity alone, next to ranking with size and brand rules in the similarity score and the price range as a filter.*

Write a [formula query](/documentation/search/search-relevance/) that boosts payload matches, reads stored scores such as popularity, and decays by recency. Enforce the price range with [payload filters](/documentation/search-design/vector-search-filtering/), and [scale each weight to the fused score](/course/beginners/module-6/ranking-and-reranking/).

> **Sunny Health** matches members to in-network providers with hard filters, similarity, and distance re-ranking in the same query. "Doing distance matching in care matching, in the database, in the same call as the vector and filter stage, is really important to us."
>
> Nikhil Karnik, Founding Engineer, Sunny Health. [Read the Sunny Health case study](/blog/case-study-sunny-health-ai/)

For its next test, merchandising changes the weight on size or brand in the request, with every promotion still relevant to the returning shopper's search.

### Hand Your Model a Short List of the Strongest Candidates

An enterprise retailer ranks its top few hundred results with its own trained model. Its ML engineers size that list to the app's latency budget.

![Today, the model scores the whole pool; with Qdrant, the stages pass it a short list](/blog/rethink-reranking/learned-ranker.svg)

*Today, the model scores the whole pool. With Qdrant, it scores a short list from the stages.*

Your model receives the candidates after fusion, rescoring, and rules. [Start at 10 candidates](/documentation/search-tuning/when-a-reranker-is-worth-it/) and raise the count once a win holds, since every candidate takes a forward pass (one run of the model).

> [Moonsift searches more than 15 million products with Qdrant](/blog/case-study-moonsift/) and runs its own ranking outside Qdrant, on the candidates Qdrant returns. "Qdrant's flexible retrieval strategies allow us to experiment with different ways of capturing shopping intent. Combined with our human evaluation framework, we can continuously refine retrieval and ranking to deliver more relevant results."
>
> I-chun Han, Lead Machine Learning Engineer, Moonsift

The retailer's model still makes the final call for every shopper, human or agent, on the list its ML engineers size to the app's latency budget, and the data scientists keep the model they trained.

### Serve Regulated Data from Full-Precision Vectors

Back to the clinician: for a pediatric dose, every reviewer asks for results from full-precision vectors. Compliance has to sign off on the clinician's results, and finance on the RAM bill.

![Every full-precision vector in RAM, next to hot vectors in RAM and the rest on disk](/blog/rethink-reranking/regulated-data.svg)

*A single tier keeps every full-precision vector in RAM; tiered memory keeps hot vectors in RAM and the rest on disk.*

Keep vectors at full precision (float32) and place each in a [memory tier](/documentation/ops-configuration/memory-tiers/): RAM for the prefetch, disk for rescoring. Where policy allows it, [add a quantized (compressed) copy](/documentation/search-tuning/when-your-collection-outgrows-ram/) and rescore against the originals. Measure the first reads from disk against your p99 latency (99% of queries finish within this time).

> **Bayer** uses the quantized option: it keeps quantized vectors in RAM and full-precision originals on disk across about 135 million points, then rescores with 3x oversampling. [Read the Bayer case study](/blog/case-study-bayer/)

The clinician gets full-precision results for the pediatric dose, compliance signs off on them, and finance pays for RAM that holds only the most-read vectors.

## Fuse, Rescore, or Rerank: Pick the Trade Your Budget Can Carry

Every pattern trades something. Each cost has a unit you can price from your own bill. Ranking quality is priced in nDCG@10 (normalized discounted cumulative gain at 10, a standard measure of how well the top 10 are ordered).

| Pattern | Benefit | Cost and How to Price It |
|---|---|---|
| Fusion ([RRF or DBSF](/documentation/search-tuning/how-to-tune-hybrid-search/)) | The lightest option, all in Qdrant | Ranks by positions or scores alone, so a model that reads the text can order the results better. Price it as the nDCG@10 gap a reranker would close on your queries. |
| Rescoring in the query | A sharper order from a stored vector, with inference optional | Storage for the extra vector. Cut RAM use with [TurboQuant quantization](/documentation/manage-data/quantization/#turboquant-quantization), which keeps the original vectors. Price it as the monthly figure from the [Cloud calculator](https://cloud.qdrant.io/calculator?provider=aws&region=us-east-1&vectors=15000000&dimension=1024&replicas=2&quantization=Scalar&storageOptimized=false&sparseVectors=0&sparseElements=0). |
| External reranker | A model you pick | Inference on every query: latency and GPU. Price it as searches × candidates × cost per candidate. |

Lead with rescoring when storage allows it. Use fusion when the budget is leanest. [Reranking in Qdrant](/articles/reranking-in-qdrant/) measures what late interaction rescoring, MUVERA, and cross-encoders add in quality, latency, and storage on five public datasets.

You save when you move any of these patterns into the query, because extra engines and merge code leave the query path. Price the saving as each engine's monthly license and hosting bill, plus engineer hours per month × loaded hourly rate.

Run each pattern wherever your security team approves: [Qdrant Cloud](/documentation/cloud/getting-started/) with role-based access control, [Hybrid Cloud](/documentation/hybrid-cloud/) in your own Kubernetes cluster, or [Private Cloud](/documentation/private-cloud/), fully air-gapped in your own Kubernetes cluster. Qdrant Cloud is [SOC 2 Type 2 and HIPAA](/blog/soc-2-type-ii-hipaa/) certified, with HIPAA on the Standard and Premium tiers and reports in the Trust Center. Hybrid and Private Cloud run on your own infrastructure. Price the deployment as the Cloud tier your compliance review requires.

Find your trade by experiment. Plan for three to five days (a coding agent can run the loop for you). The [search-tuning guides](/documentation/search-tuning/how-to-tune-hybrid-search/) walk through each step.

![The experiment's steps to pick the pattern that wins on your own queries: sample, baseline, tune, challenge, validate](/blog/rethink-reranking/experiment-steps.svg)

*Sample your data, set a baseline, tune it, challenge it with a model, and validate the winner.*

Before the challenge step, [measure the gap a model could close](/documentation/search-tuning/when-a-reranker-is-worth-it/). Score the candidates as if they were perfectly ordered, then compare with today's nDCG@10. If the candidates already hold the right items, the model stays.

Whichever pattern your queries pick, the order of work stays the same: move the sorting into the query, measure the gap, and keep a model where it wins on your data.
