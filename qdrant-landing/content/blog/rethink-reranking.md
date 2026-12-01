---
draft: false
title: "Rethink Reranking: What Does It Take to Put the Right Answer First?"
short_description: "Fuse, rescore, and apply business rules inside the Qdrant query, then give your reranker only the judgment calls."
description: "Run every ranking stage your query can carry inside Qdrant: hybrid retrieval, fusion, rescoring, and business rules. Then pay for a reranking model only where it measurably beats a tuned query. Five use cases show how search teams moved their ranking into the query."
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

*For search engineers, the platform teams who run the stack, and the leaders who sign off on its budget.*

Run every ranking stage your query can carry inside Qdrant, and pay for an external model only where it measurably beats a tuned query.

Picture a clinician searching a hospital's drug-label library for "paracetamol dose for a 4-year-old." Getting the right answer to the top takes four jobs, and they pull against each other:

- **Match the words.** Drug names are exact. Celebrex and Celexa are spelled two letters apart and are different drugs (an anti-inflammatory and an antidepressant), so a near-spelling is a wrong answer.
- **Match the meaning.** The US label for the same drug says "acetaminophen" and may never use the word "paracetamol" at all.
- **Follow the rules.** Only the current label version counts, and only its pediatric section.
- **Put the best answer first.** The dosing table for ages 2 to 11 belongs above the general warnings, even though both mention the drug.

![The clinician's query is matched by words and by meaning, filtered by the label rules, then ordered so the dosing table comes first](/blog/rethink-reranking/clinician-four-jobs.svg)

*Each job that puts the dosing table on top becomes a stage of the Qdrant query.*

Keyword search alone misses the label that says "acetaminophen," and vector search alone can rank Celexa right next to Celebrex. So most search teams run both, often with a database for filters, and code that merges whatever each returns. Then a reranking model orders the merged list, and it can only reorder what it's handed. If the right label never made the list, no model will find it.

Qdrant [runs these jobs as stages inside the query](/documentation/search/hybrid-queries/): keyword and vector retrieval side by side, filters at every stage, fusion by rank or by score, then rescoring and formula boosts such as favoring the latest guidance. A reranker you keep scores the 10 or so strongest candidates that come out the other end.

![The Qdrant query carries every stage before your ranker](/blog/rethink-reranking/query-pipeline.svg)

**Qdrant prepares the candidates, and your model makes the final call on their order.**

## How Search Teams Moved Their Ranking into Qdrant

Pick the use case closest to yours. In each one, a team's choice, such as a keyword weight or a boost, becomes a query setting you can test.

### Put the Best Fit First Across Keyword and Vector Matches

A recruiter searches "senior Rust engineer, Berlin." Keyword search knows Rust is a language, vectors know a systems programmer fits, and merge code decides who wins.

App engineers tune keyword scoring, and data scientists tune the vectors, so the recruiter's ranking reflects both teams' work.

![Today, two engines merge in code; in the Qdrant query, BM25 and dense retrieval fuse](/blog/rethink-reranking/merge-engines.svg)

*Qdrant fuses BM25 and dense retrieval inside the query.*

Run BM25 (the standard keyword-scoring function) and dense vectors as prefetches in [the query](/documentation/search/hybrid-queries/), fuse them with Reciprocal Rank Fusion (RRF) or [Distribution-Based Score Fusion (DBSF)](/documentation/search-tuning/how-to-tune-hybrid-search/), and filter at each stage. A prefetch is a retrieval step inside the query.

> **Himalayas** moved from Algolia and Elasticsearch to hybrid search with payload filters. [Read the Himalayas case study](/blog/case-study-himalayas/)

> **GoPerfect** runs hybrid search across more than 200 million profiles, and its LLM orchestration layer assembles the final ranking on top of Qdrant's results. [Read the GoPerfect case study](/blog/case-study-go-perfect/)

### Ship Each Ranking Test as a Formula Change

A returning shopper wears a size 38 and buys the same two brands every season. Merchandising wants to test how much each signal counts.

Merchandising's boosts and the weights that data scientists learn from clicks sit in the same formula, so every promotion still fits the shopper's search.

![Ranking by similarity alone, next to ranking with business rules inside the score](/blog/rethink-reranking/business-rules.svg)

*With a formula, you add size, brand, and price rules to the similarity score.*

Write a [formula query](/documentation/search/search-relevance/) that boosts payload matches (matches on each item's stored metadata), reads stored scores such as popularity, and decays the score with age. Enforce the price range with [payload filters](/documentation/search-design/vector-search-filtering/), and [scale each weight to the fused score](/course/beginners/module-6/ranking-and-reranking).

> **Sunny Health** ranks healthcare providers for its voice agent with geographic reranking, and reports up to 57% lower retrieval latency on complex provider matching than on its previous Postgres pipeline. [Read the Sunny Health case study](/blog/case-study-sunny-health-ai/)

### Bring Long-Tail Matches to Page One

A marketplace wants rare sizes on page one. An analyst types a company's German name and expects the English record.

The analyst's research agent gets the English record first, because data scientists bring the embeddings and app engineers bring the trading names.

![Today, each vector is queried and merged in code; in Qdrant, named vectors feed a rescoring query](/blog/rethink-reranking/several-representations.svg)

*Qdrant rescores the candidates against named vectors inside the query.*

Store each representation as a named vector, one of several vectors Qdrant stores on the same item. Prefetch each one filtered and unfiltered, then [rescore with a larger vector than the prefetch used, or with a multivector](/documentation/tutorials-basics/reranking-hybrid-search/). For the analyst, [BM25 gives each trading name](/documentation/search/text-search/full-text-search/#bm25) in a list its own score, and Qdrant ranks the record by its best match.

> **Tripadvisor** runs multimodal search across more than a billion pieces of user-generated content about hotels, restaurants, and traveler behavior, in text and images. [Read the Tripadvisor case study](/blog/case-study-tripadvisor/)

### Spend Model Inference on a Short List of Strong Candidates

An enterprise retailer ranks its top few hundred results with its own trained model.

Every shopper, human or agent, gets the model's ordering. Data scientists keep their model, and ML engineers size the list to the app's latency budget.

![Today, the model scores the whole pool; with Qdrant, the stages hand it a short list](/blog/rethink-reranking/learned-ranker.svg)

*Qdrant's stages narrow the pool to a short list for your model to score.*

Qdrant hands your model the candidates after fusion, rescoring, and rules. [Start at 10 candidates](/documentation/search-tuning/when-a-reranker-is-worth-it/) and raise the count once the relevance gain holds up on held-out queries, since [every candidate takes a forward pass](/documentation/search-tuning/when-a-reranker-is-worth-it/) (one run of the model).

Run the model where it suits you: a cross-encoder (a model that reads the query and a candidate together) through [FastEmbed](/documentation/embeddings/fastembed/) on a GPU you run, or a [hosted model billed per call](/documentation/search-precision/reranking-semantic-search/).

Qdrant returns [one final score per result](/documentation/search/hybrid-queries/#custom-scoring-with-a-formula-query). A ranker that needs each stage's score as a feature takes a second request.

> **Moonsift** searches more than 15 million products with Qdrant, then deduplicates, scores, and spreads the candidates in its own ranking step. Human evaluators score almost every release. [Read the Moonsift case study](/blog/case-study-moonsift/)

> "Qdrant's flexible retrieval strategies allow us to experiment with different ways of capturing shopping intent. Combined with our human evaluation framework, we can continuously refine retrieval and ranking to deliver more relevant results."
>
> I-chun Han, Lead Machine Learning Engineer, Moonsift

### Serve Exact Answers from Regulated Data

Back to the clinician: for a pediatric dose, every reviewer asks for exact results.

Compliance signs off on the clinician's results, and finance signs off on the RAM bill.

![Every full-precision vector in RAM, next to hot vectors in RAM and the rest on disk](/blog/rethink-reranking/regulated-data.svg)

*Keep every vector at full precision, with hot vectors in RAM and the rest on disk.*

Keep vectors at full precision (float32) and place each in a [memory tier](/documentation/ops-configuration/memory-tiers/): RAM for the prefetch, disk for rescoring. Where policy allows it, [add a quantized (compressed) copy](/documentation/search-tuning/when-your-collection-outgrows-ram/) and rescore against the originals. Measure first reads from disk against your p99 latency (99% of queries finish within this time).

> **Bayer** keeps quantized vectors in RAM and originals on disk across about 135 million points, then rescores with 3x oversampling. [Read the Bayer case study](/blog/case-study-bayer/)

## Where Should Your Reranker Budget Go?

Most teams add a reranker after a benchmark shows it helps, and that's a fair reason. Look closer, though, and much of what the model does is sorting: putting the current, in-stock, in-policy results first. Qdrant's query already does that work. Save the model for the judgment calls.

Then someone asks how many candidates the model should score. We hear that question from search teams, and it's a hard one to settle. A shorter candidate list keeps every search fast, and a longer one gives the model more chances to see the right answer.

Every pattern trades something. The table compares each pattern's gain with its cost.

| Pattern | Gain | Cost |
|---|---|---|
| Rescoring in the query | A sharper order than retrieval alone, from a stored vector, with inference optional | Storage, at about 1/8 to 1/2 of full-precision vectors with [TurboQuant datatypes](/documentation/manage-data/vectors/#turbo4) |
| External reranker | A model you pick | A [forward pass per candidate](/documentation/search-tuning/when-a-reranker-is-worth-it/), on your GPU or billed per call |
| Fusion by rank (RRF) or by score ([DBSF](/documentation/search-tuning/how-to-tune-hybrid-search/)) | A merged list computed from the retrievers' own ranks and scores | Ranks on positions or scores alone, so a model that reads the text can order the list more accurately than fusion does |

Find your pattern by experiment. Plan three to five days, and a coding agent can run the steps for you.

1. Take a sample of 100,000 to 1,000,000 points with labeled queries, and write your targets down first, such as 99% recall at a p99 under 100 ms.
2. Separate exact matches from similar ones: put prices, versions, locations, and stock in payload filters, and let vectors handle the similarity work.
3. [Tune fusion first](/documentation/search-tuning/how-to-tune-hybrid-search/), and make the tuned query the bar to beat.
4. Try a planned model as a formula or a rescoring vector, then as a reranker. Keep the reranker only if its gain holds up on held-out queries.

Then price the move from your own bills. Add up the extra engines' license and hosting, the engineer hours on merge code, and the inference you save (searches × candidates dropped × cost per candidate). Set that total against Qdrant's monthly price from the [Cloud calculator](https://cloud.qdrant.io/calculator?provider=aws&region=us-east-1&vectors=15000000&dimension=1024&replicas=2&quantization=Scalar&storageOptimized=false&sparseVectors=0&sparseElements=0).

> **GlassDollar** migrated from Elasticsearch, and its infrastructure costs dropped to roughly 60% of the previous setup's costs. The team also removed its keyword-specific workarounds. [Read the GlassDollar case study](/blog/case-study-glassdollar/)

Go deeper with the [search-tuning guides](/documentation/search-tuning/how-to-tune-hybrid-search/) and the [search-quality series](/articles/relevance-and-evaluation/).

## Bring Your Queries and Leave with Your Pattern

With the stages in the query, the clinician gets the dosing table first, and the model you keep has a short list to score.

Book a relevance proof of concept with a Qdrant solutions architect. Bring your labeled queries and today's baseline. You'll leave with the pattern that fits your data and the measurements to back it up.

[Talk to Us](/contact-us/)
