---
title: "Tune E-Commerce Search for AI Shopping Agents"
short_description: "Tune hybrid product search for AI shopping agents: evaluation, index recall, ties, sparse query cuts, fusion, boosts, and score thresholds."
description: "Tune e-commerce search for AI shopping agents over the Universal Commerce Protocol (UCP): golden set, P@4, hybrid fusion, score boosting, and score thresholds."
weight: 120
author: Evgeniya Sukhodolskaya & Clelia Bertelli
date: 2026-12-15T00:00:00+00:00
draft: false
keywords:
  - e-commerce search
  - agentic shopping
  - Universal Commerce Protocol
  - hybrid search
  - product catalog
  - search evaluation
---

# Tune E-Commerce Search for AI Shopping Agents

AI agents are driving an ever-increasing volume of traffic to e-commerce platforms: over the Black Friday weekend alone, [Shopify estimated a 6.6x increase (2025 -> 2026) in orders going through AI channels](https://www.shopify.com/news/bfcm-data-2026). For now, agent purchases are still a small part of the total number of orders, but the pattern is clear: **agent shoppers are coming**, and we need to be ready. 

This guide helps with the preparation and answers: 
- **What makes search in your catalog seamless for agents?** 
- **How can you tune your search pipeline according to agentic search specifics?** We combine hybrid search, product image reranking, and business signals in Qdrant, and on a fashion catalog of ~1M products raise precision at four (P@4) from 59% to 73% for queries without filters or sorting.

For a video version of this guide, watch our Agentic Shoppers webinar:

{{< youtube "_1KN71wFNM0" >}}

## How AI Shopping Agents Search Product Catalogs

**Humans** are impatient searchers, writing short queries full of typos:
- they get discouraged immediately when search doesn't return any (relevant) results: 1 in 3 leaves right after a search with no results;
- and they hate waiting: at Amazon, every 100 ms of page delay cost about 1% of sales.

Yet, one can't call them search time optimizers: they're used to scrolling product catalogs, searching for a perfect match, so [they check 3 to 5 result pages per query](https://ir.cwi.nl/pub/27725/27725.pdf).

**Agents**, on the contrary, put a lot of stubbornness into finding the right product, they don't get annoyed and rarely mistype:
- their queries are longer, often highly specific (to the point the agent gets stuck);
- according to the *"How to Win Bots and Influence Purchases"* article, they are "ruthless optimizers": they take everything into account: price, shipping fees, delivery timeline, ratings...

But so far they can't be called explorers like human shoppers: they check only the very top of the results page ([Muse looks at about three product pages](https://www.a16z.news/p/welcome-to-the-b2a-economy-how-agents)).

Agentic shoppers are easier; they are very similar in their "taste": a product that is "liked" by one of them has a 73% chance of being "liked" by at least one other. So, good news, it seems like the focus can be shifted from figuring out per-shopper-specific strategies to **serving agents with a search pipeline optimized for one of them** (*which is what we do here*).

But before optimizing search pipelines for agents, we need to make sure agents can access this search in the first place.

### How the Universal Commerce Protocol (UCP) Works

The [Universal Commerce Protocol (UCP)](https://ucp.dev) is an open standard for business-to-agent communication developed by Google and Shopify and released in early 2026. The idea is simple, especially if you are familiar with MCP (Model Context Protocol): instead of every shop integrating with every agent, now each shop can reach any agent that speaks UCP. 

UCP defines different **capabilities** that the retail business can implement and expose as its profile under `/.well-known/ucp`.

The integration with MCP gives UCP a great advantage: **every MCP-capable agent can connect to a UCP server, no extra setup needed**.

### Product Search with UCP's search_catalog

The `search_catalog` tool allows the agent to query the retail business catalog resource, even using custom settings that the shop can add.  
While UCP defines request and response formats, the **search and ranking logic rests entirely on the search engineer's shoulders**, and that's where Qdrant can help.

{{< island path="content/documentation/headless/ecommerce-search/ucp-architecture" ratio="720 / 345" >}}
![The agent and the shop each list four capabilities and connect only the ones both support, catalog and checkout. The agent calls search_catalog, the shop runs it on its own search, here Qdrant, and four products come back.](/docs/ecommerce-search/ucp-architecture.png)
{{< /island >}}


## Building Hybrid Product Search with Qdrant

To give a grounded piece of advice on UCP and agentic shoppers, we built a UCP server on top of a fashion catalog ([ucp-qdrant-demo](https://github.com/qdrant-labs/ucp-qdrant-demo) repository) with ~1M products.  
In this demo, Qdrant combines three product representations: 
- [dense](/documentation/manage-data/vectors/#dense-vectors) [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) embeddings on the `title` + `category`
- sparse neural embeddings from [granite-embedding-30m-sparse](https://huggingface.co/ibm-granite/granite-embedding-30m-sparse) on the `title`
- [gemini-embedding-2](https://ai.google.dev/gemini-api/docs/embeddings) multimodal embeddings on the product photo. 

These are sensible demo (!) defaults demonstrating that better search pipelines are born out of access to several search combinations (lexical, semantic, multimodal) and embedding representations (dense, sparse neural, and, even if not used in this demo, multivector ones).

To tune search pipelines successfully, one needs: 
1. A pipeline to start from/something to compare to, aka **baseline**; 
2. Some **metric of relevance** and labeled data to check your pipeline against -- **golden set**;
3. Mere luck in keeping your leadership from measuring your pipelines with the LGTM@5 metric.

### Baseline Product Search Pipeline

We started from a hybrid search pipeline in which dense, sparse, and image lists of 200 candidates each are fused with [Reciprocal Rank Fusion (RRF)](/documentation/search/hybrid-queries/#reciprocal-rank-fusion-rrf) at Qdrant's default `k=2`.  
On top, we added two small, business-logic-dependent [scoring boosts](/documentation/search/search-relevance/#score-boosting): +0.01 for products in stock, and up to +0.05 for the most-rated ones.  

Fusing several searches with RRF is a default choice often worth trying as a first step.  
However, this approach is not a silver bullet -- uncalibrated RRF doesn't distinguish between weak and strong retrieval legs. Moreover, these retrieval legs can be more or less fitting depending on the query type (long/short, discovery/exact request, ...).  

Hence, we were expecting to have some room for improvement. 

### Measuring Search Relevance with Precision@4

NDCG, the [most used metric for measuring search quality on benchmarks](https://arxiv.org/abs/2104.08663), is based on the idea that the importance of a product's relevance decreases together with its rank in search results: even if humans scroll result pages, they have position bias, and usually prefer top-placed products.

Agentic search relevance metrics will have to be slightly different, as every metric should reflect measured search behavior.  
For example, [UDCG](https://arxiv.org/abs/2510.21440) (Utility and Distraction-aware Cumulative Gain) was proposed to replace NDCG for agents. An LLM reads all retrieved results at once rather than top to bottom, and **related but irrelevant results actively make its answer worse**. The authors found that removing the position discount entirely gives nearly identical results.

Our metric of choice here is `P@4` (precision at 4), because our agentic shopper "sees" four products per page.  
All four reach the agent at once, so a relevant product counts the same at place 1 and at place 4, and so does an irrelevant one: no position discount as in NDCG.

```text
order   places 1 to 4    P@4    NDCG@4
A       ✓  ✓  ✓  ✗       0.75   1.00
B       ✗  ✓  ✓  ✓       0.75   0.73
```

### Building a Product Search Evaluation Dataset

A golden set is a set of queries paired with the products relevant to them (details in [Measuring Retrieval Relevance](/documentation/search-evaluation/retrieval-relevance/)). It should measure search relevance on close-to-reality, varied queries and scenarios, ideally, of course, made from real search logs.

We built ours by combining short Amazon ESCI queries (what humans type) with longer Amazon-C4 shopper messages (what conversational search looks like these days). 

On top, we tested separate agentic shopper UCP tool-calling scenarios: the shopping agent can send search requests through UCP with the following customizations:
- Search with a category filter (for example, "tommy hilfiger men jacket" with category `men`)
- Search within a price range (for example, jacket with a maximum price of $58.98)
- Sorting by price (for example, `sort: price_asc`)

...and we need to ensure relevance of results under these conditions.

To produce qrels (query-product pairs labeled relevant or not), we did a dirty hack of [pooling](https://doi.org/10.1145/290941.291014) and letting three cheap LLM judges (`Claude Haiku 5.5`, `GPT-6 Luna`, and `Gemini 2.5 Flash-Lite`) label each query-product pair. They were instructed that a product is relevant only when it satisfies every property the query states. 

{{< island path="content/documentation/headless/ecommerce-search/golden-set" ratio="720 / 288" >}}
![Three model judges vote on whether a product matches the query ugly christmas sweater, and the majority label joins the golden set. P@4 looks up the label of each of the four products the agent sees: 3 of 4 are relevant.](/docs/ecommerce-search/golden-set.png)
{{< /island >}}


> Instructions on how to generate such a golden set are in the [GENERATE.md](https://github.com/qdrant-labs/ucp-qdrant-demo/blob/main/eval/GENERATE.md) document of the UCP demo.  
> Additional details are in our [golden dataset card on Hugging Face](https://huggingface.co/datasets/kroetenWanderung/amazon-fashion-search-llm-qrels).

## How to Tune Product Search for AI Agents

Here's a checklist that we roughly followed when tuning the search pipeline on the **dev part** of our golden set from baseline to the final state (the **eval part** stays held out for the final check). 

**Spoiler alert**: On the **eval part** of the golden set, quality increased across every query and tool call type.

{{< island path="content/documentation/headless/ecommerce-search/tuned-pipeline" ratio="720 / 157" title="Default search, eval set of 2,229 queries." >}}
![The baseline pipeline finds candidates by words, meaning, and photos, fuses them with RRF, and adds a large boost: P@4 0.59. The tuned pipeline cuts the words query, uses photos to order the candidates, and shrinks the boost: P@4 0.73.](/docs/ecommerce-search/tuned-pipeline.png)
{{< /island >}}


> For details, with all the code, metrics and caveats, check the [UCP demo repository](https://github.com/qdrant-labs/ucp-qdrant-demo/blob/main/docs/search-tuning.md).  
> If you're a visual learner, check out the [presentation](https://github.com/qdrant-labs/ucp-qdrant-demo/blob/main/docs/agentic-shoppers-webinar-2026-12-15.pdf).

### Step 1: Measure Vector Search Recall

When a product you expect is missing from dense vector search results, the first thing to check is whether [brute force, "exact" search](/documentation/search/search/#exact-search) would have found it, since the [filterable HNSW vector index Qdrant uses](/documentation/manage-data/indexing/#vector-index) is approximate.  

In e-commerce, it is very important to take into account **filtered approximate vector search recall** on fields your shoppers are likely to filter on.

> Our guide on [measuring ANN recall](/documentation/tutorials-search-engineering/ann-recall/) shows how to compute it.

`recall@100`, the share of the exact top 100 that approximate vector search returns, was between 0.93 and 0.97 for both dense text and image search with and without filters, so the **index configuration seemed healthy** enough. 

### Step 2: Handle Ties in Search Rankings

Products with exactly the same score produce ties, and Qdrant in some particular cases does not guarantee a deterministic order among ties.  
So if the products at places 4 and 5 tie, the agent can see a different one on each identical tool call, and P@4 will change based on luck. 

For example, exact duplicates in the index, such as products sharing a photo, are one of the causes of ties.

To make the metric stable, we recommend using a **tie-aware relevance metric**, where the tied products share the places that are left.

{{< island path="content/documentation/headless/ecommerce-search/tie-aware-score" ratio="720 / 375" title="Pick which tied product takes the 4th place." >}}
![Three products with the same score compete for place 4. Each one in that place gives a different P@4, 0.75 or 0.50, and the tie-aware P@4 averages them: (0.75 + 0.50 + 0.50) / 3 = 0.58.](/docs/ecommerce-search/tie-aware-score.png)
{{< /island >}}

### Step 3: Prune Sparse Query Terms

Learned sparse models often [expand a query](/course/essentials/day-3/sparse-retrieval-demo/#splade-sparse-lexical-and-expansion-model) (and almost always documents) with related terms. Some of these terms are noise.

The `max_sparse_dims` search parameter ([available as of Qdrant v1.21](/documentation/search/text-search/sparse-vector-search/#approximate-sparse-search)) keeps only the N strongest (by weight) query terms. Its main purpose is to make sparse search faster, as ["fewer lists visited = faster search"](/articles/sparse-query-cutting/), but it can also help with reducing the aforementioned noise.

It may sound counterintuitive that dropping terms from a query can improve relevance. The strongest few terms capture what the shopper asked for, while the long tail holds loosely related words, which mostly match products that share nothing but such a word. So cutting the tail likely removes more false positives than true ones.

{{< island path="content/documentation/headless/ecommerce-search/query-pruning" ratio="720 / 288" >}}
![The query healing gemstone bracelet expands to 53 weighted terms. Keeping only the strongest terms drops weak ones such as weapon.](/docs/ecommerce-search/query-pruning.png)
{{< /island >}}

```python
search_params = SearchParams(max_sparse_dims=32)
```

Keeping 32 terms gave the largest gain for the sparse list on its own (+0.0325 P@4, 95% interval [+0.0211, +0.0448]), although in the full search the gain was not significant, so we kept it as a cheap cleanup.

### Step 4: Compare Hybrid Search Fusion and Image Reranking

In the baseline configuration, default RRF let the weaker search legs drag the strongest, text-to-image one down.

We compared the baseline to RRF with `k=60`, [Distribution-Based Score Fusion (DBSF)](/documentation/search/hybrid-queries/#distribution-based-score-fusion-dbsf), and *fusion through reranking* where dense and sparse lists prefetch the candidates and the photo embedding similarity to the query orders them in one final list:

{{< island path="content/documentation/headless/ecommerce-search/fusion-methods" ratio="720 / 381" >}}
![Three ranked lists for the query ugly christmas sweater, from words, meaning, and photo search. RRF adds a score from each list that depends only on the product's position, DBSF rescales each list to 0 to 1 and adds the scores, and photo reranking orders the deduplicated words and meaning candidates by photo similarity to the query. Each method puts a different set of products in the four places the agent sees.](/docs/ecommerce-search/fusion-methods.png)
{{< /island >}}


| 747 dev queries | P@4 | Change versus Baseline, 95% interval | Median latency |
|---|---:|---|---:|
| RRF, k=2 | 0.5712 | Baseline | 55.3 ms |
| RRF, k=60 | 0.6362 | +0.0650 [+0.0490, +0.0828] | 56.8 ms |
| DBSF | 0.6405 | +0.0693 [+0.0534, +0.0857] | 57.0 ms |
| **Photo rerank** | **0.7164** | **+0.1452 [+0.1244, +0.1666]** | **35.9 ms** |

The photo rerank won by a large margin and was also the fastest.

> This pipeline works for our catalog and might not work for yours. Check our guides on [tuning hybrid search](/documentation/search-tuning/how-to-tune-hybrid-search/) and on [when a reranker is worth it](/documentation/search-tuning/when-a-reranker-is-worth-it/).

### Step 5: Boost Products by Availability and Popularity

An in-stock boost can put an in-stock jacket ahead of an unavailable one, but a boost that is too large risks taking over the relevance ranking.

{{< island path="content/documentation/headless/ecommerce-search/boost-size" ratio="720 / 306" >}}
![Five candidate products ranked by photo similarity plus an in-stock boost and a popularity boost. With the boosts sized for RRF scores, the boosts outweigh the narrow spread of photo similarities and two popular, in-stock but irrelevant products reach the four places the agent sees. With the boosts rescaled to the photo similarity spread, they only nudge the order, and three of the four places hold relevant products.](/docs/ecommerce-search/boost-size.png)
{{< /island >}}

What counts as large or small depends on the spread of the relevance scores; hence, you need to calibrate your score boosting whenever you change the pipeline; see our [product-boosting guide](/documentation/ecommerce-search/formula-query-boosting/) for how.

### Step 6: Tune Score Thresholds by Query Type

Sorting by price put cheap but less relevant products at the top, so we needed a minimum similarity score cutoff before sorting.

**A vector similarity score is not a relevance probability**, which means the **cutoff has to be calibrated per use case**.

Moreover, it's widely known in the industry that different types of queries behave differently. At [Delivery Hero](https://mices.co/mices2024/slides/roman-grebennikov-mices-2024.pdf), one fixed threshold left 70% of searches with zero results, and good thresholds depended on the model, query length, language, and brand.

So we split our queries by length. For short queries (up to 5 words), we labeled random candidates of the dev queries, fitted the share of relevant products at each similarity score, and picked the score where 6 products in 10 are relevant: `MIN_SCORE = 0.4028`.

{{< island path="content/documentation/headless/ecommerce-search/min-score" ratio="720 / 302" >}}
![Products plotted by price and score. Sorting by price alone returns cheap irrelevant products. A minimum score of 0.4028 drops the products that score lower, and the agent gets the four cheapest products that pass it.](/docs/ecommerce-search/min-score.png)
{{< /island >}}


Long queries turned out not to be clearly separable by similarity score: a relevant product outscored an irrelevant one for the same query in only 61% of pairs, against 80% for short queries (50% would be a coin flip). So we let long queries run as-is, with no threshold.

The threshold goes into the [prefetch](/documentation/search/hybrid-queries/#multi-stage-queries) as [`score_threshold`](/documentation/search/search/#filtering-results-by-score), while [`order_by`](/documentation/search/hybrid-queries/#sort-results-by-a-payload-field) sorts what passes it by price:

```python
query_points(
    prefetch=Prefetch(
        prefetch=[dense, sparse],
        query=q.image, using="image",
        limit=100,
        score_threshold=min_score(query_text, sort),  # None for long queries
    ),
    query=OrderByQuery(order_by=OrderBy(key="price_min", direction="asc")),
)
```

With this trick, P@4 for "cheapest first" on short queries went from 0.49 to 0.61, at the cost of showing products that are about $7 more expensive (median).

The known caveat is that a fixed score threshold can leave a results page empty (42 of 440 short dev queries for us). That is fine when showing an irrelevant product is a bigger risk than showing nothing. Otherwise, set up a fallback.

## Search Relevance Results Before and After Tuning

All six (seven 🫴🫴) steps interact, and their effects don't simply add up. We scored the combination of all the steps against the baseline on the held-out eval set of 2,229 queries:

| Tool Call | Before | After | Change (95% interval) |
|---|---|---|---|
| Default search | 0.5854 | **0.7292** | +0.1438 [+0.1316, +0.1545] |
| Price cap | 0.5625 | **0.7028** | +0.1403 [+0.1277, +0.1526] |
| Cheapest first | 0.3573 | **0.5291** | +0.1717 [+0.1583, +0.1855] |
| Price cap, cheapest first | 0.3241 | **0.5056** | +0.1815 [+0.1675, +0.1950] |
| Category filter | 0.6891 | **0.8133** | +0.1241 [+0.1054, +0.1435] |

These are offline search-focused metrics, so they do not tell you about purchases or satisfaction, hence...

**Log, log, log...!** Set up logging and tracing from the very beginning. A/B testing wasn't trivial before, and now with agentic tool calling, it gets even less trivial, so you need some logged patterns to make business decisions on.

**What it looks like in practice.** To make the numbers concrete, we connected the baseline and the tuned pipeline to Muse, a shopping agent, and gave it the same request both times: "I need a kid's pajama for my child that has dinosaurs on it. Best if it has a triceratops or a t-rex, they are my child's favorites."

With the baseline pipeline, the agent showed four products, but the first one is a space shuttle and planets set that only carries "T-Rex" in its title, so the photo does not match the text, and the products with a triceratops are nowhere to be found.

![Muse shows four pajama sets for the dinosaur request with the baseline pipeline. The first is a space shuttle set with T-Rex in its title, the others have dinosaur prints, and none shows a triceratops.](/docs/ecommerce-search/muse-before.png)

With the tuned pipeline, all four products have dinosaurs in the photo, and they include a T-Rex set and a triceratops set, which are exactly the two dinosaurs the request names.

![Muse shows four pajama sets for the dinosaur request with the tuned pipeline. All four have dinosaur prints, one with a T-Rex and one with a triceratops.](/docs/ecommerce-search/muse-after.png)

In any case:

- Run every step on the fashion catalog with the [UCP demo](https://github.com/qdrant-labs/ucp-qdrant-demo), then on your own data.
- Share your results or ask the authors on [Qdrant Discord](https://qdrant.to/discord).
- [Subscribe](/subscribe/) to get the next guides first.

P.S. Qdrant is a search backend for several e-commerce businesses, such as [Moonsift](/blog/case-study-moonsift/), [Bazaarvoice](/blog/case-study-bazaarvoice/), [ConvoSearch](/blog/case-study-convosearch/), and [Alhena AI](/blog/case-study-alhena/). We gathered a lot of [e-commerce guidance](/e-commerce/), some of it born out of our experience and research, some of it -- out of sweat and tears of our solution architects. We recommend that you check it out!


