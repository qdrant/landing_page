---
title: "How to Boost Products in E-commerce Search"
short_description: "Rank products by popularity, price, stock, and freshness, and measure how each boost affects search relevance."
description: "Use Qdrant Formula Queries to boost products in e-commerce search. Learn how to set boost weights, choose between filters and boosts, and measure the impact on relevance."
weight: 110
author: Clelia Bertelli
date: 2026-12-07T00:00:00+00:00
draft: false
keywords:
  - e-commerce search ranking
  - boost products in search results
  - e-commerce search relevance
  - search ranking business rules
  - product popularity boosting
  - Qdrant Formula Query
guide_series: true
aliases:
  - /documentation/tutorials-search-engineering/ecommerce-search/
---

# How to Boost Products in E-commerce Search

A shopper types "white sofa" into your marketplace, and vector search returns the sofas that best match the query. Your merchandising team also wants in-stock sofas first, well-reviewed sofas ahead of unreviewed ones, and sofas in the shopper's budget above the rest.

Qdrant's [formula queries](/documentation/search/search-relevance/#score-boosting) do that sorting inside the query, from the payload fields you already store. Your application sets the ranking rules per request, so each page, shopper, or experiment can use different weights, and Qdrant applies them before it returns the results. The application does not have to fetch a large pool of candidates, read their business data from another system, and reorder them itself: a formula rescores each candidate in a pool by adding payload fields, such as review counts or stock, to the candidate's similarity score. Writing a formula takes a few minutes, while choosing its weights takes measurement, so this first part of the series shows how to start a boost, measure it, and dial it back, with results from seven experiments on a real product search dataset.

{{< island path="content/documentation/headless/ecommerce-search/formula-query" ratio="1200 / 420" title="A formula query rescores the candidates of a prefetch by adding boosts from payload fields to each similarity score, so a popular, in-stock product can move ahead of a closer match that is out of stock. The scores are illustrative." >}}
![A prefetch returns 100 candidates with similarity scores, and a formula that reads payload fields for popularity and stock adds a boost to each score. In the ranked list, the Leather sofa scores 1.00 and moves to first, the Velvet loveseat scores 0.98, the out-of-stock Linen 3-seater falls from first to third at 0.88, and the Sectional scores 0.86.](/docs/ecommerce-search/formula-query.svg)
{{< /island >}}

The path from the first query to a boost on your own catalog has three steps:

- **Start:** Measure the spread of your candidate scores once, and start every boost at 0.1 to 0.2 times that spread.
- **Measure:** Compare nDCG@10 on labeled queries with and without the boost, because a boost always improves the metric it targets, even when it lowers relevance.
- **Dial back:** Lower the multiplier when nDCG drops below the unboosted baseline, and keep boosts small for signals that do not predict relevance, such as an unrelated personalization signal.

{{< accordion >}}
- title: "How We Tested"
  content: |
    We used [WANDS](https://github.com/wayfair/wands), Wayfair's product search dataset, which has 42,994 products and 480 queries with human relevance labels (Exact, Partial, Irrelevant). Search ran on Qdrant Cloud 1.20.2 with `mxbai-embed-large-v1` dense vectors, SPLADE sparse vectors, and reciprocal rank fusion (RRF). WANDS includes review counts and ratings but no price, stock, or dates, so we generated those three signals with a fixed seed.

    We measure relevance with nDCG@10, a score from 0 to 1 that rises when the products humans labeled best appear near the top of the 10 results. Without any boost, nDCG@10 is about 0.70 over all 480 queries, and the price and personalization experiments use subsets of the queries with baselines of about 0.73 and 0.74. The [`qdrant-labs/formula-query-boosting-bench` repository](https://github.com/qdrant-labs/formula-query-boosting-bench) contains all the code and raw results.
{{< /accordion >}}

## Rescore a Hybrid Query with a Formula

A boost can only reorder products that retrieval has already found, so every query in this guide first builds a pool of good candidates and then lets the formula decide their order. Dense and sparse retrieval each fetch 100 candidates, RRF merges the two lists, and a formula rescores the merged pool before Qdrant returns the top 10:

```python
from qdrant_client import QdrantClient, models

# use your cluster URL and API key
client = QdrantClient(url="<YOUR_QDRANT_CLOUD_URL>", api_key="<YOUR_API_KEY>")

SPREAD: float = 0.64  # the scale of the fused scores, derived in the next section

# use Qdrant Cloud Inference,
# no local model needed
dense = models.Prefetch(
    query=models.Document(
        text="white sofa", model="mixedbread-ai/mxbai-embed-large-v1"
    ),
    using="dense",
    limit=100,
)
sparse = models.Prefetch(
    query=models.Document(text="white sofa", model="prithivida/splade_pp_en_v1"),
    using="sparse",
    limit=100,
)
hybrid = models.Prefetch(
    prefetch=[dense, sparse],
    query=models.RrfQuery(rrf=models.Rrf(k=2)),
    limit=100,
)

popularity_boost = models.MultExpression(mult=[0.2 * SPREAD, "pop_norm"])
formula = models.FormulaQuery(
    formula=models.SumExpression(sum=["$score", popularity_boost]),
    defaults={"pop_norm": 0.0},  # products without reviews
)

points = client.query_points(
    collection_name="products", prefetch=hybrid, query=formula, limit=10
).points
```

The final score of each candidate is its similarity score plus a popularity term, which reads the payload field `pop_norm`, a popularity value between 0 and 1. The [documentation](/documentation/search/search-relevance/#score-boosting) lists every expression that a formula can use, including conditions, decay functions, and geo distance.

The formula reads payload fields for every candidate in the pool on every query, and reading an unindexed field might be adding some extra latency to the search, so create an index on every field that a formula reads: a float index for `pop_norm` and the other numeric fields, a datetime index for `created_at`, and a keyword index for `attrs`.

```python
for field_name, field_schema in [
    ("pop_norm", models.PayloadSchemaType.FLOAT),
    ("created_at", models.PayloadSchemaType.DATETIME),
    ("attrs", models.PayloadSchemaType.KEYWORD),
]:
    client.create_payload_index(
        collection_name="products",
        field_name=field_name,
        field_schema=field_schema,
    )
```

## Scale Each Weight to Your Score Spread

A boost that is too small changes nothing, and a boost that is too large ignores the similarity score and returns the most popular products whatever the query. A formula adds numbers to `$score`, so a boost only has an effect when it is comparable to the gaps between scores, and those gaps depend on the retrieval method. Across our 480 queries, the spread between the first and the hundredth candidate was about 0.12 for dense-only search and about 0.64 for hybrid search with RRF (`k=2`, Qdrant's default). A raw weight of 0.2 therefore exceeds the entire dense-only spread and lets a popular product jump past every other candidate, while the same weight barely moves the hybrid results.

{{< chart id="formula-boosting/weight-scale" caption="nDCG@10 as the boost weight grows, for dense-only and hybrid search. A raw weight breaks dense-only search at a weight where hybrid search still works, and multiplying the weight by the spread of the candidate scores gives both searches the same behavior up to a multiplier of 0.5." >}}

A multiplier of 0.2 means the boost can move a product up by about a fifth of the gap between the best and the worst candidate, whatever scores your retriever produces. To get there, measure the spread of your own scores once and write every weight as a multiplier times that spread. The following function measures the spread on a sample of real queries:

```python
from typing import NamedTuple


class Query(NamedTuple):
    dense: list[float]
    sparse: models.SparseVector


def measure_spread(queries: list[Query]) -> float:
    gaps: list[float] = []
    for query in queries:  # a sample of real queries
        points = client.query_points(
            collection_name="products",
            prefetch=[
                models.Prefetch(query=query.dense, using="dense", limit=100),
                models.Prefetch(query=query.sparse, using="sparse", limit=100),
            ],
            query=models.RrfQuery(rrf=models.Rrf(k=2)),
            limit=100,
        ).points
        gaps.append(points[0].score - points[-1].score)  # rank 1 minus rank 100
    return sum(gaps) / len(gaps)
```

A multiplier between 0.1 and 0.2 is a safe starting point, and the same multiplier then behaves the same way with either retriever. Measure the spread again whenever you change the embedding model, the fusion method, or `k`, because all three change the spread.

## Normalize the Signal, Then Cap It

Review counts have a long tail, so a formula that uses raw counts lets a few products dominate every query, and shoppers then see the same bestsellers whatever they search for. We normalized popularity at indexing time with `ln(1 + reviews) / ln(1 + max_reviews)`, which places it between 0 and 1 and makes the gap between 10 and 1,000 reviews count for more than the gap between 1,000 and 2,000.

Normalizing compresses the long tail, but a signal that spikes can still push one product far ahead of the rest, so a cap sets the most that any single product can gain from a signal. The following example caps the popularity boost at one full spread:

```python
capped_popularity: models.MinExpression = models.MinExpression(
    min=[
        SPREAD,  # no product gains more than this from popularity
        models.MultExpression(mult=[2 * SPREAD, "pop_norm"]),
    ]
)
```

{{< chart id="formula-boosting/popularity-cap" caption="The share of the top 10 filled by the 5% most popular products, and nDCG@10, as the popularity weight grows, with and without the cap. The two lines differ only at a multiplier of 2." >}}

In our runs, the cap changed nothing at normal weights and helped only at a multiplier of 2, so use it as protection for signals that can spike, such as raw view counts, and not as a reason to raise weights. The `min` expression requires Qdrant 1.19.1 or later.

## Filter Hard Rules and Boost Shopper Preferences

The choice between a filter and a boost decides whether a shopper can still find a product that breaks a rule. As a matter of fact, a constraint can work as a filter, which removes non-matching products from the results, or as a boost, which keeps every product and ranks matching products higher. A filter fits constraints where showing a violating product is a mistake, and a boost fits constraints where a violating product is merely less welcome.

The following table assigns common marketplace constraints to a filter or a boost:

| Constraint | Use | Reason |
| --- | --- | --- |
| Ships to the shopper's country | Filter | A product that cannot be delivered is a mistake in the results |
| Size, age limit, or compliance rule | Filter | A product that breaks the rule is a mistake in the results |
| Price range selected by the shopper | Filter | The shopper explicitly asked to exclude products outside the range |
| Price range inferred from shopper behavior | Boost | A product slightly outside the range can still be the right product |
| Brand or color preference | Boost | A product without the preference can still match the query |
| In stock | Boost | A shopper who searches for an out-of-stock product still needs to find it |
| Recently added | Boost | An older product can still match the query |

A boost keeps out-of-range products in the results and only ranks them lower, which is what a soft preference needs. A boost for a price range multiplies a range condition by a weight, so products inside the range receive the boost and products outside it do not:

```python
price_boost: models.MultExpression = models.MultExpression(
    mult=[
        0.2 * SPREAD,
        models.FieldCondition(key="price", range=models.Range(gte=120, lte=400)),
    ]
)
```

The following chart shows how often each choice meets the constraint: a filter always returns 100%, and a boost approaches that share as the multiplier grows.

{{< chart id="formula-boosting/filter-vs-boost-share" caption="The share of the top 10 that satisfies the constraint, for a boost by weight multiplier and for a filter, which has no weight and stays at 100%." >}}

The cost of a filter in relevance follows the share of the top 10 that it removes. Only 43% of the top 10 products fell inside our price range, so the price filter cost far more than the stock filter, which removed the 15% of the top 10 that were out of stock.

{{< chart id="formula-boosting/filter-vs-boost" caption="Change in nDCG@10 for a boost, by weight multiplier, and for a filter, which has no weight and stays flat. Both the price range and the stock status are unrelated to relevance in this data." >}}

WANDS has no prices, so its labels were written without any shopper budget in mind, and nDCG penalizes the price filter for removing products that the labels rate as relevant. The measured cost therefore likely overstates the cost for real shoppers, so test a price filter with your own labels or an A/B test.

A range that the shopper selects in the interface differs from our inferred range, because the shopper asked for the exclusion, so a filter fits. To sort by price after the shopper chooses a range, filter in the prefetch and apply `order_by` to the candidates, as the [hybrid queries documentation](/documentation/search/hybrid-queries/#sort-results-by-a-payload-field) shows.

A narrow filter can also leave fewer candidates than a results page needs: our price filter returned fewer than 10 products for 52 of 379 queries. Run your most selective filter on real queries and count the results, and use a boost instead when too few remain and the constraint allows some slack.

A filter applied after retrieval can leave a short page, because it removes products from a pool that was already cut to 100, so you should put each filter in the prefetches, so that the 100 candidates already satisfy it. The following function builds a dense prefetch that keeps only products that ship to a country, and the sparse prefetch needs the same filter:

```python
def shippable_prefetch(dense_vector: list[float], country: str) -> models.Prefetch:
    ships_to_country = models.Filter(
        must=[
            models.FieldCondition(
                key="ships_to", match=models.MatchValue(value=country)
            )
        ]
    )
    return models.Prefetch(
        query=dense_vector, using="dense", filter=ships_to_country, limit=100
    )
```

## Boost Signals That Predict Relevance

### Personalization

Price and stock are facts about a product, while personalization and freshness are bets that the shopper wants the boosted products, so these two boosts can lower relevance when the bet is wrong. To see how much a wrong bet costs, we boosted products that share the shopper's favorite attribute, such as color or material, with shopper profiles at three strengths: unrelated to the relevant products, half related, and all related. The boost multiplies a condition on the product's attributes by a weight:

```python
def favorite_attribute_boost(
    favorite_attribute: str, multiplier: float
) -> models.MultExpression:
    has_favorite_attribute = models.FieldCondition(
        key="attrs", match=models.MatchValue(value=favorite_attribute)
    )
    return models.MultExpression(mult=[multiplier * SPREAD, has_favorite_attribute])
```

{{< chart id="formula-boosting/signal-quality" caption="Change in nDCG@10 when boosting the shopper's favorite attribute, by weight multiplier. An unrelated signal only lowers relevance, and a closely related signal raises relevance at every weight." >}}

The unrelated signal lowered relevance and still doubled the share of top-10 products with the favorite attribute at a multiplier of 0.2, from 14% to 28%, so a rising business metric shows only that the formula runs as written. A closely related signal improved relevance at every weight. Measure relevance alongside the business metric before you raise the multiplier.

### Freshness

A freshness boost lets new arrivals compete with established products that have collected reviews. It gives the largest bonus to products added today and shrinks it as products age. We used an exponential decay on `created_at`, and its `scale` sets the fade length: the age at which the bonus drops to half (`midpoint` of 0.5). A short `scale` rewards only the newest products, while a long `scale` spreads the bonus over several months. For datetime fields `scale` is given in seconds, so the following function converts the fade length from days:

```python
from datetime import datetime, timezone


def freshness_boost(multiplier: float, fade_days: int) -> models.MultExpression:
    recency = models.ExpDecayExpression(
        exp_decay=models.DecayParamsExpression(
            x=models.DatetimeKeyExpression(datetime_key="created_at"),
            target=models.DatetimeExpression(
                datetime=datetime.now(timezone.utc).isoformat()
            ),
            scale=fade_days * 24 * 60 * 60,
            midpoint=0.5,
        )
    )
    return models.MultExpression(mult=[multiplier * SPREAD, recency])
```

In our data, a freshness boost improved relevance only slightly, even though new products were more likely to be relevant, so it mostly changes which products shoppers see. Prefer a long fade when you raise the weight, because long fades lose less relevance than short ones.

{{< chart id="formula-boosting/freshness-fade" caption="Change in nDCG@10 when boosting recently added products, by weight multiplier, for four fade lengths. New products are more likely to be relevant in this data, and slower fades lose less relevance at large weights." >}}

Keep personalization and freshness boosts at a multiplier of 0.2 or lower until your own data shows that the signal predicts relevance.

## A Pool of 100 Candidates Is Enough for the Top 10

It is tempting to fetch more candidates so that a boost has more to choose from, and this section shows that it does not help. A formula reorders only the candidates that the prefetch returns, but at modest weights a boost reorders products that were already close in score. Pools from 50 to 500 candidates gave the same top 10 in our runs, so a pool of 100 is enough, and a bigger pool does not repair a boost that performs badly.

{{< chart id="formula-boosting/candidate-pool" caption="nDCG@10 and the share of the top 10 that matches the shopper, for pools of 50 to 500 candidates at a multiplier of 0.2. Both lines stay flat as the pool grows, for an unrelated and for a closely related profile signal." >}}

When an important product never appears, check retrieval and filters before the formula, and see the [candidate depth guide](/documentation/search-tuning/candidate-depth/) for choosing how many candidates to fetch. A larger pool also adds latency, so measure latency before you change the pool size.

## What to Tune Next

Our benchmark used synthetic prices, shopper profiles, and dates on a mid-size catalog, and real catalogs are messier, so run the [benchmark code](https://github.com/qdrant-labs/formula-query-boosting-bench) on your own data before you pick weights. It works against any Qdrant cluster on 1.19.1 or later, and a free Qdrant Cloud cluster is enough. The [relevance documentation](/documentation/search/search-relevance/) covers every expression, and the post on [decay functions](/blog/decay-functions/) goes deeper on freshness and distance boosts.

The post [Rethink Reranking](/blog/rethink-reranking/) places formula queries among the other reranking approaches in this series. After the formula is tuned, test a reranker against your best first stage before paying for one, using the guide [When Is a Reranker Worth It?](/documentation/search-tuning/when-a-reranker-is-worth-it/). If the products you want never reach the candidate pool, revisit [candidate depth](/documentation/search-tuning/candidate-depth/).
