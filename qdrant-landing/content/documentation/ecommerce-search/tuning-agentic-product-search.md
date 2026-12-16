---
title: "Tuning E-Commerce Search for Agentic Shoppers"
short_description: "Tune hybrid product search for shopping agents step by step: eval set, ANN recall, sparse terms, fusion, boosts, and minimum scores."
description: "Tune an e-commerce search that serves shopping agents over UCP. Build an eval set, check ties and ANN recall, fuse dense, sparse, and image results, size business boosts, and set a minimum score."
weight: 120
author: Evgeniya Sukhodolskaya & Clelia Bertelli
date: 2026-12-15T00:00:00+00:00
draft: false
keywords:
  - e-commerce search tuning
  - agentic shopping search
  - Universal Commerce Protocol
  - hybrid search product catalog
  - search evaluation golden set
  - minimum relevance score
---

# Tuning E-Commerce Search for Agentic Shoppers

AI agents are driving an ever-increasing volume of traffic to e-commerce platforms: only in the Black Friday weekend, [Shopify estimated](https://www.shopify.com/news/bfcm-data-2026), orders that went through AI channels increased 6.6x with respect to 2025, and [Salesforce reported](https://www.salesforce.com/news/stories/cyber-week-ai-sales-2026/) that agents accounted for $75.8 _billion_ of global exchanges, out of a total of $357 billion. Despite fully autonomous agent purchases being still a small part of the total number of orders, the pattern is clear: agent shoppers are coming, and we need to adapt to them. And this guide aims to answer exactly this: how can you make agents interact with your search pipeline seamlessly? And how can you tune the pipeline so that it surfaces relevant results that are well-suited for how agents search? 

## Bringing Agents to Your Business

### Humans and Agents Search Differently

Humans are lazy and impatience searchers: they use short, keyword-based queries, are more likely to leave the search when it doesn't return any results, yet are willing to spend 2 to 4 rounds (on average) per shopping session. 

On the other hand, agents put a lot of effort into finding the right product: their queries are longer, often highly specific (to the point the agent gets stuck because it doesn't find anything), and they are generally faster, sometimes needing as little as 1 query to find the perfect result.

Quoting a [recent a16z article](https://www.a16z.news/p/welcome-to-the-b2a-economy-how-agents), agents are also "ruthless optimizers": they take into account everything (price, shipping fees, delivery timeline, ratings...), and that's why they are much more influenced by things that generally humans don't consider much, like the first prodcuts to show up, or those with best reviews. 

Also, AI systems are very similar in their "taste": a product that is recommended by one of them has a 73% chance of being recommended by others, which generally doesn't happen with human shoppers. Optimizating for one specific agent, thus, unblocks more AI recommendations, so the main issue shifts from creating agent-specific strategies to incentive them to buy your product to finding a way of reaching as many agents with a pipeline optimized for one (which is what we do here).

### The Universal Commerce Protocol

The [Universal Commerce Protocol](https://ucp.dev) is an open standard for business-to-agent communication developed by Google and Shopify and released in early 2026. The idea is simple, and similar to MCP: instead of every shop integrating with every agent, now each shop can reach any agent that speaks UCP. 

A UCP server can expose various functionalities, and it aims to serve an agent in the whole e-commerce lifetime, from discovery to purchase, and beyond (order tracking and refunds). The server does this by exposing different resources and tools that the business can implement and expose as their profile under `/.well-known/ucp`. A platform (agent or other application) that connects to the UCP server also sends its own profile and capabilities, so that the shop knows what the client can do and what resources to expose to it. 

UCP can be exposed through different channels: REST API, MCP, Agent-to-Agent (A2A) server or even embedded in the shop's own website or service. The integration with MCP gives UCP a great advantage: every MCP-capable agent (virtually every one of them) can connect to the server, no extra setup needed.

What interests us in particular from UCP are the search capabilities: the `search_catalog` tool allows the agent to query the catalog resource, also using custom filters and other settings that the shop can add: while UCP defines request and response format, the search and ranking logic is completely on the search engineer's shoulders, and that's where Qdrant comes in to help.

{{< island path="content/documentation/headless/ecommerce-search/ucp-architecture" ratio="760 / 330" title="A shopping agent reaches your catalog through a UCP server, and the search and ranking logic behind it, which runs on Qdrant, is the part this guide tunes." >}}
![A shopping agent on the left sends a query and filters to a UCP server, which exposes the profile at /.well-known/ucp and the search_catalog tool over REST, MCP, or A2A. The UCP server searches Qdrant, which holds dense MiniLM vectors on the title and category, sparse granite vectors on the title, and Gemini vectors on the product photo, and products flow back to the agent. A dashed frame around the UCP server and Qdrant marks the search and ranking logic as the shop's own.](/docs/ecommerce-search/ucp-architecture.svg)
{{< /island >}}


## The Right Product at the Right Time

So, what does that search logic look like in practice? To find out, we built a UCP server on top of a fashion catalog (the [ucp-qdrant-demo](https://github.com/qdrant-labs/ucp-qdrant-demo) repository), where Qdrant searches three product representations: [dense](/documentation/manage-data/vectors/#dense-vectors) MiniLM vectors on the title and category, [sparse](/documentation/manage-data/vectors/#sparse-vectors) granite vectors on the title, and Gemini vectors on the product photo. 

We started from a plain [hybrid search](/documentation/search/hybrid-queries/#hybrid-search), which fused dense, sparse, and image lists of 200 candidates each with [RRF](/documentation/search/hybrid-queries/#reciprocal-rank-fusion-rrf) at Qdrant's default `k=2` and added an in-stock [boost](/documentation/search/search-relevance/#score-boosting) of 0.01 and a popularity weight of 0.05, and we tuned it one step at a time: the keyword query, the way the lists are combined, the business boosts, and the products allowed into a price sort. 

The steps that follow keep only the most important pieces of our experimentation: for the full walkthrough, with all the code, tables, and caveats, see the [search tuning guide on GitHub](https://github.com/qdrant-labs/ucp-qdrant-demo/blob/main/docs/search-tuning.md).

{{< island path="content/documentation/headless/ecommerce-search/search-pipeline" ratio="720 / 434" title="The search pipeline as tuned in this guide, with the step that tunes each stage. The minimum score and the price sort apply only to some requests." >}}
![Six stacked stages joined by arrows: find candidates with dense and sparse search and a cut sparse query (Step 3), rerank by photo similarity (Step 4), apply a minimum score for short queries on a price sort (Step 6), add in-stock and popularity boosts (Step 5), sort by price when asked (Step 6), and return four products scored with P@4 on a golden set (Steps 0 to 2).](/docs/ecommerce-search/search-pipeline.svg)
{{< /island >}}

### Step 0: Build an Eval Set Before You Tune

Nothing else works without a golden set, so [we built one](https://huggingface.co/datasets/kroetenWanderung/amazon-fashion-search-llm-qrels) by combining short ESCI queries (what humans type) with longer Amazon-C4 shopper messages (what agents tend to send), and by letting three LLM judges label each query-product pair: a product is relevant only if it satisfies every property the query states. We split the queries into a dev set for tuning and an eval set that is scored once at the end.

Our metric is `P@4`, the share of relevant products among the four we return (empty places count as irrelevant), because the agent shows four products per page and, as we saw, agents care a lot about what comes first. Every change is reported with a 95% interval from a paired bootstrap, which resamples queries while keeping the old and new result of each query together: if the interval includes zero, the gain is not statistically significant.

### Step 1: Count Ties, Qdrant Does Not Break Them for You

Products with exactly the same score or price are tied, and Qdrant (in some particular cases) does not guarantee a deterministic order among them, so if the products at places 4 and 5 tie, the agent can see a different one on each identical call, and P@4 changes with it. Exact duplicates, such as products sharing a photo, are one of the main causes for ties, and, since we're dealing with an e-commerce dataset, we have many such cases. 

To make the metric stable we used a **tie-aware score**, where the tied products share the places that are left: if places 1 to 3 hold 2 relevant products and 3 products tie for place 4 with one of them relevant, P@4 is (2 + 1/3) / 4 = 0.58 on every run. In our final search, two identical runs changed the top four of 32 of 747 dev queries, which is small but enough to blur the comparison between close versions.

{{< island path="content/documentation/headless/ecommerce-search/tie-aware-score" ratio="720 / 250" title="Three tied products share place 4, and only one of them is relevant: a fixed order scores the page 0.75 or 0.50 depending on which one comes first, while the tie-aware score is 0.58 on every run." >}}
![Places 1 and 2 hold relevant products A and B, place 3 holds the irrelevant product C, and place 4 is shared by three tied products D, E, and F, of which only D is relevant. A fixed order scores 0.75 if D comes first and 0.50 if E or F does, while the tie-aware score is (2 + 1/3) / 4, which is 0.58.](/docs/ecommerce-search/tie-aware-score.svg)
{{< /island >}}

### Step 2: Check the Approximate Index Recall

When a product you expect is missing, the first thing to check is whether [exact search](/documentation/search/search/#exact-search) would have found it, since [HNSW](/documentation/manage-data/indexing/#vector-index) is approximate: `recall@100`, the share of the exact top 100 that normal search returns, was between 0.93 and 0.97 for both dense text and image search, with and without price and category filters, so the index was not our problem. 

Our guide on [measuring ANN recall](/documentation/tutorials-search-engineering/ann-recall/) shows how to compute it, and, beyond just the raw recall, is also important to take into account filtered recall on fields your customers are likely to want filters on.

### Step 3: Check Whether a Sparse Query Needs All Its Expanded Terms

Learned [sparse](/documentation/manage-data/vectors/#sparse-vectors) models expand a query with related terms, and some of them are noise. The `max_sparse_dims` search parameter keeps only the N strongest query terms (it ships in Qdrant v1.21, and until then we cut the query on the client), which also makes sparse search faster because fewer posting lists are read.

It may sound counterintuitive that dropping terms from a query can improve relevance, but the granite model we use for the titles expands a query into a long list of terms: in our [sparse search benchmarks](/articles/sparse-query-cutting/), a typical Granite-30M query carried about 229 non-zero terms. The strongest few capture what the shopper asked for, while the long tail of weak terms mostly matches products that share only a loosely related word, so cutting the tail removes more noise than it removes real matches.

{{< island path="content/articles/headless/sparse-query-cutting/query-cutting" ratio="900 / 360" title="Keeping only the highest-weight terms of a sparse query means the search reads fewer posting lists." >}}
Diagram of a sparse query with five weighted terms. Keeping only the highest-weight terms means the search reads fewer posting lists.
{{< /island >}}

```python
search_params = SearchParams(max_sparse_dims=32)
```

Keeping 32 terms gave the largest gain for the keyword list on its own (+0.0325 P@4, 95% interval [+0.0211, +0.0448]), although in the full search the gain was not significant, so we kept it as a cheap cleanup.

### Step 4: Choose What to Retrieve and How to Fuse Results

Text describes the exact characteristics of a jacket, while its photo better captures the look the shopper asked for, so combining them means deciding how much each counts. We compared [RRF](/documentation/search/hybrid-queries/#reciprocal-rank-fusion-rrf) with `k=2` and `k=60` ([what `k` does](/documentation/search/hybrid-queries/#setting-rrf-constant-k)), [DBSF](/documentation/search/hybrid-queries/#distribution-based-score-fusion-dbsf), and a different setup where the dense and sparse lists find the candidates and the photo similarity orders them:

| Variant, 747 dev queries | P@4 | Change versus RRF `k=2`, 95% interval | Median latency |
|---|---:|---|---:|
| RRF `k=2` | 0.5712 | Reference | 55.3 ms |
| RRF `k=60` | 0.6362 | +0.0650 [+0.0490, +0.0828] | 56.8 ms |
| DBSF | 0.6405 | +0.0693 [+0.0534, +0.0857] | 57.0 ms |
| Photo rerank | 0.7164 | +0.1452 [+0.1244, +0.1666] | 35.9 ms |

The photo rerank won by a large margin and was also the fastest, but this is a result for our catalog, so compare the options on your own search: our guides on [tuning hybrid search](/documentation/search-tuning/how-to-tune-hybrid-search/) and on [when a reranker is worth it](/documentation/search-tuning/when-a-reranker-is-worth-it/) show how.

{{< island path="content/documentation/headless/search-tuning/fusion-signals" ratio="3 / 1" title="RRF reads each document's slot, so A's dense lead flattens to one step and B, ranked near the top by both prefetches, wins. DBSF keeps the spacing on a shared axis, so A's lead survives the sum and A wins." >}}
![Two panels of dot plots, RRF on the left and DBSF on the right. Each panel has a dense line, a sparse line, and a fused line holding documents A, B, C, and D. The RRF lines space every document evenly and label the slots 4, 3, 2, 1. The DBSF lines keep the raw score spacing on one shared axis, dense running 0.55 to 0.91 with A far out to the right and B, C, and D clustered, sparse running 12.9 to 14.8. The fused lines put B first under RRF and A first under DBSF.](/articles_data/how-to-tune-hybrid-search/fusion-signals.png)
{{< /island >}}

### Step 5: Decide Whether You Need a Custom Boost

An in-stock [boost](/documentation/search/search-relevance/#score-boosting) can put an available jacket ahead of an unavailable one, but a boost that is too large for the score it nudges takes over the ranking. 

{{< island path="content/documentation/headless/ecommerce-search/formula-query" ratio="1200 / 420" title="A formula query rescores the candidates of a prefetch by adding boosts from payload fields to each similarity score, so a popular, in-stock product can move ahead of a closer match that is out of stock. The scores are illustrative." >}}
![A prefetch returns 100 candidates with similarity scores, and a formula that reads payload fields for popularity and stock adds a boost to each score. In the ranked list, the Leather sofa scores 1.00 and moves to first, the Velvet loveseat scores 0.98, the out-of-stock Linen 3-seater falls from first to third at 0.88, and the Sectional scores 0.86.](/docs/ecommerce-search/formula-query.svg)
{{< /island >}}

What counts as small depends on the spread of the scores (first minus last, per query): with RRF the median spread was 0.5, so +0.01 was a nudge, but with photo similarity it is 0.05, and the old popularity weight of 0.05 could have lifted a product from about place 100 to the top. 

For that reason we scaled both boosts by the ratio of the two spreads (`0.0565 / 0.495`), and after that, they did not lower relevance measurably (P@4 +0.0037 [−0.0007, +0.0079]), so we kept them because stock and popularity matter to the shop. The same applies whenever you change the model or the fusion: size the boosts again, and see our [product-boosting guide](/documentation/ecommerce-search/formula-query-boosting/) for how.

### Step 6: Set a Minimum Relevance Score for Price Sorts

Sorting by price puts cheap but irrelevant products at the top, so we needed a minimum score. A similarity score is not a relevance probability, though, which means the cutoff has to be measured: we labeled random candidates, fitted the share of relevant products at each score, and picked the score where 6 products in 10 are relevant. 

We did it separately for short queries (up to 5 words) and long ones, because a relevant product outscored an irrelevant one in 80% of pairs for short queries but only in 61% for long ones, which is close to a coin flip, and this is the reason why long queries, the ones agents tend to send, get no minimum at all.

For short queries the result is `MIN_SCORE = 0.4028`, which goes into the [prefetch](/documentation/search/hybrid-queries/#multi-stage-queries) as [`score_threshold`](/documentation/search/search/#filtering-results-by-score), while [`order_by`](/documentation/search/hybrid-queries/#sort-results-by-a-payload-field) sorts what passes it by price:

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

With this trick, when sorting by cheapest price on short queries, P@4 went from 0.49 to 0.61, at the cost of showing products that are about $7 more expensive (median). The known caveat is that a fixed threshold can leave a page empty (42 of 440 short dev queries): falling back to the pool without the threshold fixed every empty page on dev, at the price of a second request on those pages.

### Step 7: Mind the API Specifics and Watch Long Queries

`order_by` sorts on a single field, so products with the same price come back in an order that Qdrant does not guarantee, and a "price, then relevance" sort has to happen in the application. Agents also rewrite or shorten the shopper's message before searching (in a sample of 100 runs, a median of 34 words became 7), and a rewrite can drop a requirement, flip a negation, or invent a budget, so we suggest logging what the agent sends next to what the shopper wrote and judging the results against the shopper's own words. For long requests, a strong reranker, such as a cross-encoder or a [multi-vector](/documentation/manage-data/vectors/#multivectors) model, is worth testing.

### Step 8: Score the Whole Package

The steps interact (a new fusion changes the score scale that the boosts and the threshold were sized on), so we scored the whole package against the old search, on dev first and then once on the held-out eval set of 2,229 queries:

| Call | Before | After | Change (95% interval) |
|---|---|---|---|
| Default search | 0.5854 | 0.7292 | +0.1438 [+0.1316, +0.1545] |
| Price cap | 0.5625 | 0.7028 | +0.1403 [+0.1277, +0.1526] |
| Cheapest first | 0.3573 | 0.5291 | +0.1717 [+0.1583, +0.1855] |
| Price cap, cheapest first | 0.3241 | 0.5056 | +0.1815 [+0.1675, +0.1950] |
| Category filter | 0.6891 | 0.8133 | +0.1241 [+0.1054, +0.1435] |

Every call improved, and no interval touches zero. These are offline relevance numbers from one catalog, one query set, and LLM labels, so they do not tell you about purchases or satisfaction: treat them as a method to repeat on your own data rather than as values to copy.

## What to Explore Next

The package above is a starting point for one catalog, and the steps that moved our numbers most, the fusion and the photo rerank, are also the ones most likely to change on yours, so the first thing to do is to build an eval set like the one in Step 0 from your own queries and repeat the comparisons one step at a time. From there, these guides go deeper on each part of the pipeline:

- [How to Tune Hybrid Search in Qdrant](/documentation/search-tuning/how-to-tune-hybrid-search/) compares RRF, DBSF, and weights on your own labels, which is the check behind Step 4.
- [Candidate Depth: How Much Retrieval Is Enough?](/documentation/search-tuning/candidate-depth/) helps you choose how many candidates each prefetch should return before fusion or reranking.
- [When Is a Reranker Worth It?](/documentation/search-tuning/when-a-reranker-is-worth-it/) shows how to test a cross-encoder or a multi-vector reranker against its latency cost, which matters most for the long queries agents send.
- [Product Boosting with Formula Queries](/documentation/ecommerce-search/formula-query-boosting/) walks through business boosts on payload fields, including how to size them against your scores.
- [Approximate Sparse Search in Qdrant](/articles/sparse-query-cutting/) explains how cutting query dimensions trades recall for speed, so you can choose a value for `max_sparse_dims`.
- [Measuring ANN Recall](/documentation/tutorials-search-engineering/ann-recall/) shows how to compute plain and filtered recall for the index checks in Step 2.
- The [ucp-qdrant-demo](https://github.com/qdrant-labs/ucp-qdrant-demo) repository holds the UCP server, the eval set, and the full search tuning guide, so you can run every step of this guide on the fashion catalog before you try it on yours.
