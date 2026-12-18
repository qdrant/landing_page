---
title: "Make E-Commerce Search Ready for Agentic Shoppers"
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

# Make E-Commerce Search Ready for Agentic Shoppers

AI agents are driving an ever-increasing volume of traffic to e-commerce platforms: over the Black Friday weekend alone, [Shopify estimated a 6.6x increase (2025 -> 2026) in orders going through AI channels](https://www.shopify.com/news/bfcm-data-2026).  

For now, agent purchases are still a small part of the total number of orders, but the pattern is clear: agent shoppers are coming, and we need to be ready. 

This guide helps with the preparation and answers: 
- What makes search in your catalog seamless for agents? 
- How can you tune your search pipeline according to agentic search specifics? 

> For a video version of this guide, watch our [Agentic Shoppers webinar](https://www.youtube.com/live/_1KN71wFNM0).

## Introduce Agents to Your Retail Business

### Humans and Agents Search Differently

**Humans** are impatient searchers: they write short ([~1.43 words on average](https://www.luigisbox.com/blog/query-understanding/)) queries full of typos, get discouraged fast when search doesn't return any (relevant) results ([1 in 3 leaves right after a search with no results](https://www.luigisbox.com/blog/searches-without-results-data/)) and hate waiting -- [at Amazon, every 100 ms of page delay cost about 1% of sales](https://glinden.blogspot.com/2006/11/marissa-mayer-at-web-20.html).  

Yet, one can't call them search time optimizers -- they're used to scrolling product catalogs, searching for a perfect match, so they check [3 to 5 result pages per query](https://ir.cwi.nl/pub/27725/27725.pdf). 

**Agents** put a lot of stubbornness into finding the right product: their queries are longer, often highly specific (to the point the agent gets stuck because it doesn't find anything). They don't get annoyed and rarely mistype, but so far they can't be called explorers like human shoppers -- they check only the very top of the results page ([Muse looks at about three product pages](https://www.a16z.news/p/welcome-to-the-b2a-economy-how-agents)).

Quoting ["How to Win Bots and Influence Purchases" article](https://www.a16z.news/p/welcome-to-the-b2a-economy-how-agents), agents are "ruthless optimizers": they take into account everything: price, shipping fees, delivery timeline, ratings... They are influenced by things that we humans don't even consider. 

Figuring out varying human-to-human expectations is an eternal headache of an e-commerce search engineer. Agentic shoppers are easier; they are very similar in their "taste": a product that is "liked" by one of them has a [73% chance](https://www.a16z.news/p/welcome-to-the-b2a-economy-how-agents) of being "liked" by at least one other.  
So, good news, it seems like the focus can be shifted from figuring out per-shopper-specific strategies to serving agents with a search pipeline optimized for one of them (*which is what we do here*).

But before optimizing search pipelines for agents, we need to make sure agents can access this search in the first place.

### The Universal Commerce Protocol

The [Universal Commerce Protocol (UCP)](https://ucp.dev) is an open standard for business-to-agent communication developed by Google and Shopify and released in early 2026. The idea is simple, especially if you are familiar with MCP: instead of every shop integrating with every agent, now each shop can reach any agent that speaks UCP. 

A UCP server aims to support an agent in the whole e-commerce lifecycle, from discovery to purchase and delivery.  
The server does this by defining different **capabilities** that the retail business can implement and expose as their profile under `/.well-known/ucp`. A platform (agent or other application) that connects to the UCP server also sends its own profile and capabilities, so the shop and the client can settle the overlapping functionality. 

UCP can be exposed through different channels: REST API, MCP, Agent-to-Agent (A2A) server or even embedded in the shop's own website or service. The integration with MCP gives UCP a great advantage: **every MCP-capable agent can connect to the server, no extra setup needed**.

#### search_catalog

The `search_catalog` tool allows the agent to query the retail business catalog resource, even using custom settings that the shop can add.  
While UCP defines request and response format, the **search and ranking logic rests entirely on the search engineer's shoulders, and that's where Qdrant can help.**

{{< island path="content/documentation/headless/ecommerce-search/ucp-architecture" ratio="760 / 330" title="How a shopping agent searches your catalog through a UCP server." >}}
![A shopping agent on the left sends a query and filters to a UCP server, which exposes the profile at /.well-known/ucp and the search_catalog tool over REST, MCP, or A2A. The UCP server searches Qdrant, which holds dense MiniLM vectors on the title and category, sparse granite vectors on the title, and Gemini vectors on the product photo, and products flow back to the agent. A dashed frame around the UCP server and Qdrant marks the search and ranking logic as the shop's own.](/docs/ecommerce-search/ucp-architecture.svg)
{{< /island >}}


## Product Search for Agentic Shoppers

Qdrant is a search backend for several e-commerce businesses, such as [Moonsift](/blog/case-study-moonsift/), [Bazaarvoice](/blog/case-study-bazaarvoice/), [ConvoSearch](/blog/case-study-convosearch/), and [Alhena AI](/blog/case-study-alhena/). We gathered a lot of [e-commerce guidance](/e-commerce/), some of it born out of our experience and research, some of it -- out of sweat and tears of our solution architects.

As for us being Qdrant DevRel Engineers, our one and only negative trait is being too humble:)  
When we recommend something, that means that we tried and tested it on our own, like we did with our human-shopper-serving [Qdrant Shopping demo](https://demo-ecommerce-search.vercel.app/) (check out [what we learned building it](/blog/ecommerce-search-qdrant/)).  

So, to give a reasonable piece of advice on UCP and agentic shoppers, we built a UCP server on top of a fashion catalog ([ucp-qdrant-demo](https://github.com/qdrant-labs/ucp-qdrant-demo) repository) with ~1M products.  
In this demo, Qdrant combines three product representations: 
- [dense](/documentation/manage-data/vectors/#dense-vectors) [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) embeddings on the `title` + `category`
- [sparse](/documentation/manage-data/vectors/#sparse-vectors) neural embeddings from [granite-embedding-30m-sparse](https://huggingface.co/ibm-granite/granite-embedding-30m-sparse) on the `title`
- [gemini-embedding-2](https://ai.google.dev/gemini-api/docs/embeddings) multimodal embeddings on the product photo. 

These are sensible demo (!) defaults demonstrating that better search pipelines are born out of access to several search combinations (lexical, semantic, multimodal) and embedding representations (dense, sparse neural, and, even if not used in this demo, multivector ones).

To tune search pipelines successfully, one needs 
1. A pipeline to start from/something to compare to, aka **baseline**; 
2. Some **metric of relevance** and labeled data to check your pipeline against it -- **golden set**;
3. Mere luck in keeping your leadership off measuring your pipelines with LGTM@5 metric.

### Baseline

We started from a [hybrid search](/documentation/search/hybrid-queries/#hybrid-search) pipeline in which dense, sparse, and image lists of 200 candidates each are fused with [Reciprocal Rank Fusion (RRF)](/documentation/search/hybrid-queries/#reciprocal-rank-fusion-rrf) at Qdrant's default `k=2`.  
On top, two small, business-logic-dependent [scoring boosts](/documentation/search/search-relevance/#score-boosting): +0.01 for products in stock, and up to +0.05 for the most-rated ones.  

Fusing several searches with RRF is a default choice often worth trying as a first step. However, this approach is not a silver bullet -- uncalibrated RRF doesn't distinguish between weak and strong retrieval legs. Moreover, these retrieval legs can be more or less fitting depending on the query type (long/short, discovery/exact request, ...).  
Hence, we were expecting to have some room for improvement. 

### Relevance Metric

NDCG@10, the [most used metric for measuring search quality on benchmarks](https://arxiv.org/abs/2104.08663), is based on the idea that the importance of a product's relevance decreases together with its rank in search results -- even if humans scroll result pages, they have [position bias](https://arxiv.org/abs/1812.09338), and usually prefer top-placed products.

Agentic search relevance metrics are slightly different, as every metric should reflect measured search behavior and goals.  

For example, agents can get steered wrongly by search results, hence [UDCG](https://arxiv.org/abs/2510.21440) (Utility and Distraction-aware Cumulative Gain) was proposed to replace NDCG for agents.  
An LLM reads all retrieved results at once rather than top to bottom, and **related but irrelevant results actively make its answer worse**. The authors found that removing the position discount entirely gives nearly identical results.

So, our metric of choice here is `P@4` (precision at 4), the share of relevant products among the four we return (empty places count as irrelevant), because our agentic shopper "sees" four products per page.  
All four reach the agent at once, so a relevant product counts the same at place 1 and at place 4, and so does an irrelevant one: no position discount as in NDCG.

For example, here are the same four products in two orders, if these three are the only relevant products for the query:

```text
order   places 1 to 4    P@4    NDCG@4
A       ✓  ✓  ✓  ✗       0.75   1.00
B       ✗  ✓  ✓  ✓       0.75   0.73
```

### Golden Set

A golden set is a set of queries paired with the products relevant to them (details in [Measuring Retrieval Relevance](/documentation/search-evaluation/retrieval-relevance/)). It should measure search relevance on close-to-reality, varied queries and scenarios, ideally, of course, made from real search logs.

So, we built ours by combining short Amazon ESCI queries (what humans type) with longer Amazon-C4 shopper messages (what conversational search looks like these days). 

On top, we tested separate agentic shopper UCP tool-calling scenarios: the shopping agent can send search requests through UCP with the following customizations:
- Search with a category filter (for example, "tommy hilfiger men jacket" with category `men`)
- Search within a price range (for example, jacket with a maximum price of $58.98)
- Sorting by price (for example, `sort: price_asc`)

...and we need to ensure relevance of results under these conditions.

> Additional details are in our [golden dataset card on Hugging Face](https://huggingface.co/datasets/kroetenWanderung/amazon-fashion-search-llm-qrels).

To produce qrels (query-product pairs labeled relevant or not), we did a cheap dirty hack of [pooling](https://doi.org/10.1145/290941.291014) and letting three cheap LLM judges ([Claude Haiku 5.5](https://openrouter.ai/anthropic/claude-haiku-5.5), [GPT-6 Luna](https://openrouter.ai/openai/gpt-6-luna), and [Gemini 2.5 Flash-Lite](https://openrouter.ai/google/gemini-2.5-flash-lite)) label each query-product pair.  
They were instructed that a product is relevant only when it satisfies every property the query states. 

> Instructions on how to generate such a golden set are in the [GENERATE.md](https://github.com/qdrant-labs/ucp-qdrant-demo/blob/main/eval/GENERATE.md) document of the [UCP demo](https://github.com/qdrant-labs/ucp-qdrant-demo).

### Tune Search for Agentic Shoppers in Six Steps

Here's a checklist that we roughly followed when tuning the search pipeline on the **dev part** of our golden set from baseline to the final state. 

**Spoiler alert**: On the **eval part** of the golden set, quality increased across every query and tool call type. For example, P@4 went from 0.59 to 0.73 for default search without filtering or sorting conditions.

> For details, with all the code, metrics and caveats, check the [UCP demo repository](https://github.com/qdrant-labs/ucp-qdrant-demo/blob/main/docs/search-tuning.md). If you're a visual learner, check out the [presentation](https://github.com/qdrant-labs/ucp-qdrant-demo/blob/main/docs/agentic-shoppers-webinar-2026-12-15.pdf).

#### Step 1: Check the Approximate Vector Index Recall

When a product you expect is missing from dense vector search results, the first thing to check is whether [brute force, "exact" search](/documentation/search/search/#exact-search) would have found it, since the [filterable HNSW vector index Qdrant uses](/documentation/manage-data/indexing/#vector-index) is approximate.  

In e-commerce, it is very important to take into account **filtered approximate vector search recall** on fields your shoppers are likely to filter on.

> Our guide on [measuring ANN recall](/documentation/tutorials-search-engineering/ann-recall/) shows how to compute it.

`recall@100`, the share of the exact top 100 that approximate vector search returns, was between 0.93 and 0.97 for both dense text and image search with and without filters, so the **index configuration seemed healthy** enough. 

#### Step 2: Account for Ties

Products with exactly the same score produce ties, and Qdrant in some particular cases does not guarantee a deterministic order among ties.  
So if the products at places 4 and 5 tie, the agent can see a different one on each identical tool call, and P@4 will change based on luck. 

For example, exact duplicates in the index, such as products sharing a photo, are one of the causes of ties.

To make the metric stable, we recommend using a **tie-aware relevance metric**, where the tied products share the places that are left.

For example, places 1 to 3 hold 2 relevant products, and 3 products tie for place 4, one of them relevant:

```text
places 1 to 3      ✓  ✓  ✗
place 4 (tied)     ✓ | ✗ | ✗    -> counts as 1/3 of a relevant product
tie-aware P@4      (2 + 1/3) / 4 = 0.58, on every run
```

{{< island path="content/documentation/headless/ecommerce-search/tie-aware-score" ratio="720 / 250" title="Three tied products share place 4, and only one of them is relevant: a fixed order scores the page 0.75 or 0.50 depending on which one comes first, while the tie-aware score is 0.58 on every run." >}}
![Places 1 and 2 hold relevant products A and B, place 3 holds the irrelevant product C, and place 4 is shared by three tied products D, E, and F, of which only D is relevant. A fixed order scores 0.75 if D comes first and 0.50 if E or F does, while the tie-aware score is (2 + 1/3) / 4, which is 0.58.](/docs/ecommerce-search/tie-aware-score.svg)
{{< /island >}}

#### Step 3: Using Sparse Neural Retriever with Expansion? Cut!

Learned [sparse](/documentation/manage-data/vectors/#sparse-vectors) models often [expand a query](/course/essentials/day-3/sparse-retrieval-demo/#splade-sparse-lexical-and-expansion-model) (and almost always documents) with related terms. Some of these terms are noise.

The `max_sparse_dims` search parameter (stable from the upcoming Qdrant v1.21, available now in the `dev` build) keeps only the N strongest (by weight) query terms. Its main purpose is to make sparse search faster, as ["fewer lists visited = faster search"](/articles/sparse-query-cutting/), but it can also help with reducing the aforementioned noise.

It may sound counterintuitive that dropping terms from a query can improve relevance. The strongest few terms capture what the shopper asked for, while the long tail holds loosely related words, which mostly match products that share nothing but such a word. So cutting the tail likely removes more false positives than true ones.

{{< island path="content/articles/headless/sparse-query-cutting/query-cutting" ratio="900 / 360" title="Keeping only the highest-weight terms of a sparse query means the search reads fewer posting lists." >}}
Diagram of a sparse query with five weighted terms. Keeping only the highest-weight terms means the search reads fewer posting lists.
{{< /island >}}

```python
search_params = SearchParams(max_sparse_dims=32)
```

Keeping 32 terms gave the largest gain for the sparse list on its own (+0.0325 P@4, 95% interval [+0.0211, +0.0448]), although in the full search the gain was not significant, so we kept it as a cheap cleanup.

#### Step 4: Choose What to Retrieve and How to Fuse Results

In the baseline configuration, default RRF let the weaker search legs drag the strongest, text-to-image one down.

We compared the baseline to [Reciprocal Rank Fusion (RRF)](/documentation/search/hybrid-queries/#reciprocal-rank-fusion-rrf) with `k=60` ([what `k` does](/documentation/search/hybrid-queries/#setting-rrf-constant-k)), [Distribution-Based Score Fusion (DBSF)](/documentation/search/hybrid-queries/#distribution-based-score-fusion-dbsf), and *fusion through reranking* where dense and sparse lists prefetch the candidates and the photo embedding similarity to the query orders them in one final list:

| 747 dev queries | P@4 | Change versus Baseline, 95% interval | Median latency |
|---|---:|---|---:|
| RRF, k=2 | 0.5712 | Baseline | 55.3 ms |
| RRF, k=60 | 0.6362 | +0.0650 [+0.0490, +0.0828] | 56.8 ms |
| DBSF | 0.6405 | +0.0693 [+0.0534, +0.0857] | 57.0 ms |
| **Photo rerank** | **0.7164** | **+0.1452 [+0.1244, +0.1666]** | **35.9** ms |

The photo rerank won by a large margin and was also the fastest.

> This pipeline works for our catalog and might not work for yours. Check our guides on [tuning hybrid search](/documentation/search-tuning/how-to-tune-hybrid-search/) and on [when a reranker is worth it](/documentation/search-tuning/when-a-reranker-is-worth-it/).

{{< island path="content/documentation/headless/search-tuning/fusion-signals" ratio="3 / 1" title="RRF reads each document's slot, so A's dense lead flattens to one step and B, ranked near the top by both prefetches, wins. DBSF keeps the spacing on a shared axis, so A's lead survives the sum and A wins." >}}
![Two panels of dot plots, RRF on the left and DBSF on the right. Each panel has a dense line, a sparse line, and a fused line holding documents A, B, C, and D. The RRF lines space every document evenly and label the slots 4, 3, 2, 1. The DBSF lines keep the raw score spacing on one shared axis, dense running 0.55 to 0.91 with A far out to the right and B, C, and D clustered, sparse running 12.9 to 14.8. The fused lines put B first under RRF and A first under DBSF.](/articles_data/how-to-tune-hybrid-search/fusion-signals.png)
{{< /island >}}

#### Step 5: Decide Whether You Need a Custom Boosting Rule

An in-stock [boost](/documentation/search/search-relevance/#score-boosting) can put an in-stock jacket ahead of an unavailable one, but a boost that is too large risks taking over the relevance ranking.

{{< island path="content/documentation/headless/ecommerce-search/formula-query" ratio="1200 / 420" title="A formula query rescores the candidates of a prefetch by adding boosts from payload fields to each similarity score, so a popular, in-stock product can move ahead of a closer match that is out of stock. The scores are illustrative." >}}
![A prefetch returns 100 candidates with similarity scores, and a formula that reads payload fields for popularity and stock adds a boost to each score. In the ranked list, the Leather sofa scores 1.00 and moves to first, the Velvet loveseat scores 0.98, the out-of-stock Linen 3-seater falls from first to third at 0.88, and the Sectional scores 0.86.](/docs/ecommerce-search/formula-query.svg)
{{< /island >}}

What counts as large or small depends on the spread of the relevance scores, hence you need to calibrate your score boosting whenever you change the pipeline; see our [product-boosting guide](/documentation/ecommerce-search/formula-query-boosting/) for how.

#### Step 6: Tune a Minimum Similarity Threshold per Query Type

Sorting by price put cheap but less relevant products at the top, so we needed a minimum similarity score cutoff before sorting.

**A vector similarity score is not a relevance probability**, which means the **cutoff has to be calibrated per use case**.

Moreover, it's widely known in the industry that different types of queries behave differently. **At [Delivery Hero](https://mices.co/mices2024/slides/roman-grebennikov-mices-2024.pdf), one fixed threshold left 70% of searches with zero results, and good thresholds depended on the model, query length, language, and brand.**

So we split our queries by length. For short queries (up to 5 words), we labeled random candidates of the dev queries, fitted the share of relevant products at each similarity score, and picked the score where 6 products in 10 are relevant: `MIN_SCORE = 0.4028`.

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

The known caveat is that a fixed score threshold can leave a results page empty (42 of 440 short dev queries for us). That is fine when showing an irrelevant product is a bigger risk than showing nothing. Otherwise, set up a fallback: on our dev set, sorting the pool without the threshold whenever it left no product fixed every empty page, at the cost of a second request.

### Evaluate the Result

All six steps interact, and their effects don't simply add up. We scored the combination of all the steps against the baseline on the held-out eval set of 2,229 queries:

| Tool Call | Before | After | Change (95% interval) |
|---|---|---|---|
| Default search | 0.5854 | **0.7292** | +0.1438 [+0.1316, +0.1545] |
| Price cap | 0.5625 | **0.7028** | +0.1403 [+0.1277, +0.1526] |
| Cheapest first | 0.3573 | **0.5291** | +0.1717 [+0.1583, +0.1855] |
| Price cap, cheapest first | 0.3241 | **0.5056** | +0.1815 [+0.1675, +0.1950] |
| Category filter | 0.6891 | **0.8133** | +0.1241 [+0.1054, +0.1435] |

These are offline search-focused metrics, so they do not tell you about purchases or satisfaction, hence...

**Log, log, log...!** Set up logging and tracing from the very beginning. A/B testing wasn't trivial before, and now with agentic tool calling, it gets even less trivial, so you need some logged patterns to make business decisions on.

## What's Next

- Watch the [Agentic Shoppers webinar](https://www.youtube.com/live/_1KN71wFNM0) for the visual walkthrough of this guide.
- Run every step on the fashion catalog with the [UCP demo](https://github.com/qdrant-labs/ucp-qdrant-demo), then on your own data.
- Share your results or ask the authors on [Qdrant Discord](https://qdrant.to/discord).
- [Subscribe](/subscribe/) to get the next guides first.
