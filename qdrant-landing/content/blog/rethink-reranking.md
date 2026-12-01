---
draft: false
title: "Rethink Reranking: What Does It Take to Put the Right Answer First?"
short_description: "Fuse, rescore, and apply business rules inside the Qdrant query, then give your reranker only the judgment calls."
description: "Run every ranking stage your query can carry inside Qdrant: hybrid retrieval, fusion, rescoring, and business rules. Then pay for a reranking model only where it measurably beats a tuned query. Five use cases, the trade-offs, and how to price the saving."
preview_image: /blog/rethink-reranking/social_preview.png
social_preview_image: /blog/rethink-reranking/social_preview.png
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

*For search engineers weighing a reranker, and the engineering leads who approve its cost.*

Run every ranking stage your query can carry inside Qdrant, and pay for an external model only where it measurably beats a tuned query.

Picture a clinician searching a hospital's drug-label library for "paracetamol dose for a 4-year-old." Getting the right answer to the top takes four jobs, and they pull against each other:

- **Match the words.** Drug names are exact. Celebrex and Celexa are spelled two letters apart and are different drugs (an anti-inflammatory and an antidepressant), so a near-spelling is a wrong answer.
- **Match the meaning.** The US label for the same drug says "acetaminophen" and may never use the word "paracetamol" at all.
- **Follow the rules.** Only the current label version counts, and only its pediatric section.
- **Put the best answer first.** The dosing table for ages 2 to 11 belongs above the general warnings, even though both mention the drug.

![The clinician's query is matched by words and by meaning, filtered by the label rules, then ordered so the dosing table comes first](/blog/rethink-reranking/clinician-four-jobs.svg)

*Each job that puts the dosing table on top becomes a stage of the Qdrant query.*

Keyword search alone misses the label that says "acetaminophen," and vector search alone can rank Celexa right next to Celebrex. So most search teams run both, often with a database for filters, and code that merges the results. Then a reranking model orders the merged list, and it can only reorder the list it's handed. If the right label never made the list, no model will find it.

Qdrant, a vector search engine, [runs these jobs as stages inside the query](/documentation/search/hybrid-queries/): keyword and vector retrieval side by side, filters at every stage, fusion by rank or by score, then rescoring and formula boosts such as favoring the latest guidance. After these stages, the reranker you keep gets the 10 or so strongest candidates to score.

![The Qdrant query carries every stage before your ranker](/blog/rethink-reranking/query-pipeline.svg)

Qdrant prepares the candidates, and your model makes the final call on their order.

## Where Should Your Reranker Budget Go?

Most teams add a reranker after a benchmark shows it helps, and that's a fair reason. Look closer, though, and much of what the model does is sorting: putting the current, in-stock, in-policy results first. Qdrant's query already does that work. Save the model for the judgment calls.

1. **Separate exact matches from similar ones.** Put prices, label versions, locations, and stock in payload filters (filters on each item's stored metadata), and let vectors handle the similarity work. An exact rule deserves an exact filter.
2. **Find your reranker's job in the following table.** Each row points to the use case where a team moved that job into the query.
3. **Make a tuned query the bar to beat.** [Tune fusion first](/documentation/search-tuning/how-to-tune-hybrid-search/), and keep a reranker only if its gain holds up on held-out queries.
4. **Try a planned model as a formula or a rescoring vector first.** If a model still wins, it plugs in after Qdrant's stages and scores the short list.

| If Your Team | Use Case | What Changes |
|---|---|---|
| Runs a keyword engine, a filter database, or both beside a vector store | 1. Keyword and vector matches | Every retriever runs inside the query, and each extra engine's license, hosting, and sync work come off the bill. |
| Ranks by price, stock, or shopper preference | 2. Ranking tests | Each A/B variant is a formula change that engineers ship as an edit to the request. |
| Keeps several vectors per item, or wants rare matches on page one | 3. Long-tail matches | Every match reaches the ranking, and your team defines every representation inside the query. |
| Keeps its own trained ranker | 4. Your own model | Your model gets a short list to score, and inference spend follows the candidates you send. |
| Must keep full precision | 5. Regulated data | Qdrant keeps the vectors read first in RAM and the rest of the data on disk. |

A reranker earns its place when the candidates already hold the right items in the wrong order. [Measure that gap first](/documentation/search-tuning/when-a-reranker-is-worth-it/): score the candidates as if they were perfectly ordered, then compare with today's nDCG@10 (normalized discounted cumulative gain at 10, a standard measure of how well the top 10 are ordered).

Filters decide what qualifies, and vectors decide what comes closest to what the person asked for.

## How Search Teams Moved Their Ranking into Qdrant

Each use case comes from a search team Qdrant has worked with, described by size and industry. Pick the one closest to yours.

### Put the Best Fit First Across Keyword and Vector Matches

An online marketplace runs a keyword engine beside Qdrant. A recruiting platform filters in one database and ranks by vector in another. In both, code merges the results. Picture a recruiter searching "senior Rust engineer, Berlin, remote OK." The keyword index knows "Rust" is a language and "Berlin" is a city, the vectors know a "systems programmer" profile is a fit, and the merge code decides who wins.

App engineers tune keyword scoring, and data scientists tune the vectors, so the recruiter's ranking reflects both teams' work.

![Today, two engines merge in code; in the Qdrant query, BM25 and dense retrieval fuse](/blog/rethink-reranking/merge-engines.svg)

*Qdrant fuses BM25 and dense retrieval inside the query.*

**How Qdrant runs it.** Run BM25 (the standard keyword-scoring function) and dense vectors as prefetches, the retrieval steps inside [the query](/documentation/search/hybrid-queries/). Fuse them with Reciprocal Rank Fusion (RRF) or [Distribution-Based Score Fusion (DBSF)](/documentation/search-tuning/how-to-tune-hybrid-search/), and filter at each stage. Qdrant keeps "Rust" exact with BM25 and finds the systems programmer with the dense vector.

**What to confirm.** The saving holds once the extra engines leave the query path. Qdrant [fuses the union](/documentation/search-tuning/hybrid-search/) of prefetch results, so if your merge needs exact matches or a fixed sort order, test it on your data first. Fusion works on positions or scores alone, so judging what a document says stays the job of the retrievers, a rescoring vector, or your reranker.

> **Himalayas** moved from Algolia and Elasticsearch to hybrid search with payload filters. [Read the Himalayas case study](/blog/case-study-himalayas/)

> **GoPerfect** runs hybrid search across more than 200 million profiles, and its LLM orchestration layer assembles the final ranking on top of Qdrant's results. [Read the GoPerfect case study](/blog/case-study-go-perfect/)

### Ship Each Ranking Test as a Formula Change

An online marketplace lifts each shopper's sizes and brands and demotes items outside their price range. Say a returning shopper wears a size 38 and buys the same two brands every season. Those are signals the ranking should use, and merchandising wants to test how much weight each one gets.

Merchandising's boosts and the weights that data scientists learn from clicks sit in the same formula, so every promotion still fits the shopper's search.

![Ranking by similarity alone, next to ranking with business rules inside the score](/blog/rethink-reranking/business-rules.svg)

*With a formula, you add size, brand, and price rules to the similarity score.*

**How Qdrant runs it.** Write a [formula query](/documentation/search/search-relevance/) that adds weight for payload matches, reads stored scores such as popularity, and decays the score with age. Enforce the price range with [payload filters](/documentation/search-design/vector-search-filtering/), and add variety with [maximal marginal relevance (MMR)](/course/beginners/module-6/diversity-mmr/). For the returning shopper, that means a boost for size 38 and the two favorite brands, a filter for the price range, and MMR so page one shows more than one brand.

**What to confirm.** Index every field a formula scores, and [scale each weight to the fused score](/course/beginners/module-6/ranking-and-reranking), since a decay score can overwhelm RRF. If a weight keeps needing retuning, give that signal its own named vector, as in the next use case.

> **Sunny Health** ranks healthcare providers for its voice agent with geographic reranking, and reports up to 57% lower retrieval latency on complex provider matching than on its previous Postgres pipeline. [Read the Sunny Health case study](/blog/case-study-sunny-health-ai/)

### Bring Long-Tail Matches to Page One

A marketplace wants rare sizes on page one. A business-information provider matches company names across languages: an analyst types a company's German name and expects the English record, filed under a trading name they may never have seen.

The analyst's research agent gets the English record first, because data scientists bring the embeddings and app engineers bring the trading names.

![Today, each vector is queried and merged in code; in Qdrant, named vectors feed a rescoring query](/blog/rethink-reranking/several-representations.svg)

*Qdrant rescores the candidates against named vectors inside the query.*

**How Qdrant runs it.** Store each representation as a named vector, one of several vectors Qdrant stores on the same item, and prefetch each one, filtered and unfiltered for rare matches. Then [rescore with a stronger vector than the prefetch used, or with a multivector](/documentation/tutorials-basics/reranking-hybrid-search/) inside the query. For the analyst, [BM25 gives each trading name](/documentation/search/text-search/full-text-search/#bm25) in a list its own score, and the record takes its best match.

**What to confirm.** Rescoring vectors take storage. Shrink them to about 1/8, 1/4, or 1/2 of full-precision (float32) size with [TurboQuant datatypes](/documentation/manage-data/vectors/#turbo4). Set each prefetch limit to at least the offset plus the page size of the deepest page you serve, since [a shorter prefetch can return an empty page](/documentation/search/hybrid-queries/).

> **Tripadvisor** runs multimodal search across more than a billion pieces of user-generated content about hotels, restaurants, and traveler behavior, in text and images. [Read the Tripadvisor case study](/blog/case-study-tripadvisor/)

### Spend Model Inference on a Short List of Strong Candidates

An enterprise retailer ranks its top few hundred results with its own trained model. The model is there to judge the order of strong candidates, and the query's stages find them.

Every shopper, human or agent, gets the model's ordering. Data scientists keep their model, and ML engineers size the list to the app's latency budget.

![Today, the model scores the whole pool; with Qdrant, the stages hand it a short list](/blog/rethink-reranking/learned-ranker.svg)

*Qdrant's stages narrow the pool to a short list for your model to score.*

**How Qdrant runs it.** Qdrant hands your model the candidates after fusion, rescoring, and rules. The model, such as a cross-encoder (a model that reads the query and a candidate together) through [FastEmbed](/documentation/embeddings/fastembed/), scores that short list. [Start at 10 candidates](/documentation/search-tuning/when-a-reranker-is-worth-it/) and raise the count once the relevance gain holds up on held-out queries.

**What to confirm.** Qdrant returns [one final score per result](/documentation/search/hybrid-queries/#custom-scoring-with-a-formula-query). A ranker that needs each stage's score as a feature takes a second request. Budget for the model as well: [every candidate takes a forward pass](/documentation/search-tuning/when-a-reranker-is-worth-it/) (one run of the model) at query time, on a GPU you run or a [hosted model billed per call](/documentation/search-precision/reranking-semantic-search/). Choose the model by measurement. In [Qdrant's tests on five public datasets](/documentation/search-tuning/when-a-reranker-is-worth-it/), bge-reranker-base and jina-reranker-v2 were nearly the same size, and only jina-reranker-v2 ever beat tuned fusion. Treat that result as a rough guide.

> **Moonsift** searches more than 15 million products with Qdrant, then deduplicates, scores, and spreads the candidates in its own ranking step. Human evaluators score almost every release. [Read the Moonsift case study](/blog/case-study-moonsift/)

> "Qdrant's flexible retrieval strategies allow us to experiment with different ways of capturing shopping intent. Combined with our human evaluation framework, we can continuously refine retrieval and ranking to deliver more relevant results."
>
> I-chun Han, Lead Machine Learning Engineer, Moonsift

### Serve Exact Answers from Regulated Data

An academic medical center sizes its cluster for full-precision vectors. An automaker asks for high-precision retrieval over legal and risk documents. Back to the clinician: for a pediatric dose, every reviewer asks for exact results.

Compliance signs off on the clinician's results, and finance signs off on the RAM bill.

![Every full-precision vector in RAM, next to hot vectors in RAM and the rest on disk](/blog/rethink-reranking/regulated-data.svg)

*Keep every vector at full precision, with hot vectors in RAM and the rest on disk.*

**How Qdrant runs it.** Keep vectors in float32 and place each in a [memory tier](/documentation/ops-configuration/memory-tiers/): cached in RAM for the prefetch, cold on disk for rescoring. Where policy allows it, [add a quantized (compressed) copy](/documentation/search-tuning/when-your-collection-outgrows-ram/) and rescore against the float32 originals.

**What to confirm.** Full precision keeps the full storage footprint, which is the price of exact answers. Qdrant [reads cold vectors from disk on first access](/documentation/ops-configuration/memory-tiers/), so measure that latency against your p99 (99% of queries finish within this time).

> **Bayer** keeps quantized vectors in RAM and originals on disk across about 135 million points, then rescores with 3x oversampling. [Read the Bayer case study](/blog/case-study-bayer/)

## Rescore, Rerank, or Fuse: Pick the Trade-Off Your Budget Can Carry

Your team added a reranker, and the top results improved. Now a model scores each candidate before the results come back. Then someone asks how many candidates the model should score. We hear that question from search teams, and it's a hard one to settle. A shorter candidate list keeps every search fast, and a longer one gives the model more chances to see the right answer.

Every pattern trades something. Start with rescoring when you have the storage for it, and use fusion to keep everything inside Qdrant on the leanest budget. The table compares each pattern's gain with its cost.

| Pattern | Gain | Cost |
|---|---|---|
| Rescoring in the query | A sharper order than retrieval alone, from a stored vector, with inference optional | Storage, at about 1/8 to 1/2 of full-precision (float32) vectors with [TurboQuant datatypes](/documentation/manage-data/vectors/#turbo4) |
| External reranker | A model you pick | A [forward pass per candidate](/documentation/search-tuning/when-a-reranker-is-worth-it/), on your GPU or billed per call |
| Fusion by rank (RRF) or by score ([DBSF](/documentation/search-tuning/how-to-tune-hybrid-search/)) | A merged list computed from the retrievers' own ranks and scores | Ranks on positions or scores alone, so a model that reads the text can order the list more accurately than fusion does |

Find yours by experiment. Plan three to five days, and a coding agent can run the steps for you.

1. Take a sample of 100,000 to 1,000,000 points with labeled queries, and write your targets down before you start, such as 99% recall at a p99 under 100 ms. At that size, queries run through the [HNSW index](/documentation/search-tuning/before-tuning-a-qdrant-collection/) (Hierarchical Navigable Small World, Qdrant's vector index) the way they will in production.
2. Start with dense search, then add [BM25](/documentation/inference/inference-bm25/) and fusion, and note what each step changes.
3. Add filters and tune the fusion weights. Make the tuned query the bar to beat, then try a formula or a reranker.
4. Validate on held-out queries, so the gain holds on fresh questions.
5. Load-test the winning setup at your peak query rate with [bfb](https://github.com/qdrant/bfb), Qdrant's high-load benchmarking tool.

Each gain holds when a few conditions are in place. Put a payload index on every field a formula scores, and leave room in storage for rescoring vectors. If you're migrating, look for [recall@10 of 0.85 to 0.95](/documentation/migration-guidance/search-quality) against your current engine, and for keyword relevance and facet counts that match today's results. Facet counts are exact when you set the [`exact` parameter](/documentation/manage-data/payload). Test recall under several strict filters at once, on a cluster [sized with a solutions architect](/documentation/ops-optimization/read-write-contention/) for your filters, update rate, and peak traffic.

Go deeper with the [search-tuning guides](/documentation/search-tuning/how-to-tune-hybrid-search/) and the [search-quality series](/articles/relevance-and-evaluation/).

## What Would Moving the Ranking into the Query Save You?

Each line item has a unit you can price from your own bill, so the case comes from your own numbers.

| Line Item | With Qdrant | How to Price It |
|---|---|---|
| Extra engines used only for retrieval | Leave the query path | Their monthly license and hosting bills |
| Merge and handoff code | A request definition your team edits | Engineer hours per month × loaded hourly rate |
| Model inference, if you rerank | A short list per query | Searches × candidates dropped × cost per candidate |
| Extra requests per search | Qdrant's round trip | p99 latency, measured before and after in the proof of concept |
| Qdrant | Your new line | Monthly price from the [Cloud calculator](https://cloud.qdrant.io/calculator?provider=aws&region=us-east-1&vectors=15000000&dimension=1024&replicas=2&quantization=Scalar&storageOptimized=false&sparseVectors=0&sparseElements=0) |

> **GlassDollar** migrated from Elasticsearch, and its infrastructure costs dropped to roughly 60% of the previous setup's costs. The team also removed its keyword-specific workarounds. [Read the GlassDollar case study](/blog/case-study-glassdollar/)

## Bring Your Queries and Leave with Your Pattern

With the stages in the query, the clinician gets the dosing table first, and the model you keep has a short list to score.

Book a relevance proof of concept with a Qdrant solutions architect. Bring your labeled queries and today's baseline. You'll leave with the pattern that fits your data and the measurements to back it up.

[Talk to Us](/contact-us/)
