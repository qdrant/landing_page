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
---

# Boost Marketplace Search with Formula Queries

A shopper types "white sofa" into your marketplace, and vector search returns the sofas that best match the query. Your merchandising team wants more than a good match: sofas in stock should rank first, well-reviewed sofas should rank ahead of unreviewed ones, and sofas in the shopper's budget should rank above the rest.

Teams often put current, in-stock, in-budget products first with application code or a trained ranking model. Qdrant's [formula queries](/documentation/search/search-relevance/#score-boosting) do that sorting inside the query, from the payload fields you already store. A formula query rescores each candidate in a pool by adding payload fields, such as review counts or stock, to the candidate's similarity score. Formula queries are therefore the first ranking stage to try, and this first part of the series covers them.

Writing a formula might just take you a few minutes, but choosing its weights takes measurement: a weight that is too small changes nothing, and a weight that is too large lets a popular sofa that does not match the query beat the right sofa. We ran seven experiments on a real product search dataset to measure three things: the boost size at which relevance starts to drop, the signals that work better as filters than as boosts, and the effect of boosting a signal that predicts relevance poorly.

{{< island path="content/documentation/headless/search-reranking/formula-query" ratio="1200 / 420" title="A formula query rescores the candidates of a prefetch by adding boosts from payload fields to each similarity score, so a popular, in-stock product can move ahead of a closer match that is out of stock. The scores are illustrative." >}}
![A prefetch returns 100 candidates with similarity scores, and a formula that reads payload fields for popularity and stock adds a boost to each score. In the ranked list, the Leather sofa scores 1.00 and moves to first, the Velvet loveseat scores 0.98, the out-of-stock Linen 3-seater falls from first to third at 0.88, and the Sectional scores 0.86.](/docs/search-reranking/formula-query.svg)
{{< /island >}}

The results lead to four decisions, and the rest of the guide shows the measurements that support each one:

- **Starting weight:** Measure the spread of your candidate scores once, and start every boost at 0.1 to 0.2 times that spread.
- **Checking the result:** Compare nDCG@10 on labeled queries with and without the boost, and run an A/B test on the business metric, because a boost always improves the metric it targets.
- **Filters and boosts:** Filter only when violating a rule would mean returning incorrect results, and boost every other preference.
- **Weak signals:** A boost on a signal that does not predict relevance, such as an unrelated personalization signal, raised the targeted metric and still lowered relevance.

{{< accordion >}}
- title: "How We Tested"
  content: |
    We used [WANDS](https://github.com/wayfair/wands), Wayfair's product search dataset, which has 42,994 products and 480 queries with human relevance labels (Exact, Partial, Irrelevant). Search ran on Qdrant Cloud 1.20.2 with `mxbai-embed-large-v1` dense vectors, SPLADE sparse vectors, and reciprocal rank fusion (RRF). WANDS includes review counts and ratings but no price, stock, or dates, so we generated those three signals with a fixed seed.

    We measure relevance with nDCG@10, a score from 0 to 1 that rises when the products humans labeled best appear near the top of the 10 results. Without any boost, nDCG@10 is about 0.70 over all 480 queries, and the price and personalization experiments use subsets of the queries with baselines of about 0.73 and 0.74. The [`qdrant-labs/formula-query-boosting-bench` repository](https://github.com/qdrant-labs/formula-query-boosting-bench) contains all the code and raw results.
{{< /accordion >}}

## Rescore a Hybrid Query with a Formula

Every query in this guide has the same shape: dense and sparse retrieval each fetch 100 candidates, RRF merges the two lists, and a formula rescores the merged pool before Qdrant returns the top 10:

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

The formula reads each of these payload fields for every candidate, and Qdrant reads indexed fields faster, so create an index on every field that a formula reads: a float index for `pop_norm` and the other numeric fields, a datetime index for `created_at`, and a keyword index for `attrs`.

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

A formula adds numbers to `$score`, so a boost only has an effect when it is comparable to the gaps between scores. Those gaps depend on the retrieval method: across our 480 queries, the cosine scores of a dense-only search have a gap of about 0.12 between the first and the hundredth candidate, while, with RRF (using `k=2`, Qdrant's default), the score gap over the same ranks is about 0.64.

Take a popularity boost with a raw weight of 0.2: on the dense-only search, a weight of 0.2 exceeds the entire gap between rank 1 and rank 100, so a very popular product can jump past every other candidate, even if irrelevant. On the hybrid search, the same weight of 0.2 only moves products that were already close together. The results confirm this: with the raw weight, nDCG on the dense-only search fell from 0.70 to 0.65 at a weight of 0.2, while nDCG on the hybrid search barely changed.

{{< chart id="formula-boosting/weight-scale" caption="nDCG@10 as the boost weight grows, for dense-only and hybrid search. A raw weight breaks dense-only search at a weight where hybrid search still works, and multiplying the weight by the spread of the candidate scores gives both searches the same behavior up to a multiplier of 0.5." >}}

So, in order to avoid drastic side effects, a weight must match the scale of the scores from the retrieval pipeline. To find the scaling factor, we measure the spread of our own scores once and multiply every weight by that spread. The following function measures the spread on a sample of real queries:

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

After we multiplied the weights by the spread, a multiplier of 0.2 changed nDCG by an amount we could not distinguish from noise on either search, and a multiplier of 0.5 cost less than 0.01 nDCG. A multiplier between 0.1 and 0.2 is therefore a reasonable starting point, and up to a multiplier of 0.5, the same multiplier behaves the same way with either retriever. You should measure the spread again whenever you change the embedding model, the fusion method, or `k`, because all three change the spread.

## Normalize the Signal, Then Cap It

Review counts have a long tail: most products have a handful of reviews and a few have thousands. A formula that uses raw counts lets those few products dominate every query, so, to avoid this, we normalized popularity at indexing time with `ln(1 + reviews) / ln(1 + max_reviews)`. The normalization places popularity between 0 and 1 and makes the gap between 10 and 1,000 reviews count for more than the gap between 1,000 and 2,000.

While normalization did most of the work, we also tested a cap, which limits the gain that any single product can receive from a signal. We set the cap to one full spread:

```python
capped_popularity: models.MinExpression = models.MinExpression(
    min=[
        SPREAD,  # no product gains more than this from popularity
        models.MultExpression(mult=[2 * SPREAD, "pop_norm"]),
    ]
)
```

{{< chart id="formula-boosting/popularity-cap" caption="The share of the top 10 filled by the 5% most popular products, and nDCG@10, as the popularity weight grows, with and without the cap. The two lines differ only at a multiplier of 2." >}}

A cap has no effect at normal weights, because a normalized signal never reaches it, and a cap matters only at extreme weights. With a multiplier of 2, the uncapped boost filled 32% of the top 10 slots with the 5% most popular products (they fill 3.5% without a boost), and nDCG dropped to 0.57. With the cap, the 5% most popular products filled 17% of the slots, and nDCG was 0.61. The cap improves both numbers, but a cap mainly protects against signals that can spike, such as raw view counts, and a large weight stays risky with a cap in place. The `min` expression requires Qdrant 1.19.1 or later.

## Filter Hard Rules and Boost Shopper Preferences

A constraint can work as a filter, which removes non-matching products from the results, or as a boost, which keeps every product and ranks matching products higher. A filter fits constraints where showing a violating product is a mistake, and a boost fits constraints where a violating product is merely less welcome.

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

A boost for a price range multiplies a range condition by a weight, so products inside the range receive the boost and products outside it do not:

```python
price_boost: models.MultExpression = models.MultExpression(
    mult=[
        0.2 * SPREAD,
        models.FieldCondition(key="price", range=models.Range(gte=120, lte=400)),
    ]
)
```

The following chart shows how often each choice meets the constraint. A filter guarantees that every returned product satisfies the constraint, so the filter line stays at 100%. A boost raises the share of satisfying products as the multiplier grows. The boost for stock reaches the filter's level at a high multiplier, and the boost for price stays below the filter's level at every multiplier.

{{< chart id="formula-boosting/filter-vs-boost-share" caption="The share of the top 10 that satisfies the constraint, for a boost by weight multiplier and for a filter, which has no weight and stays at 100%." >}}

In our runs, the cost of a filter tracked the share of the top 10 that it removed. Only 43% of the top 10 products fell inside our price range, and the price filter lowered nDCG by 0.16, about three times the cost of the worst price boost. The stock filter removed the 15% of the top 10 that were out of stock and lowered nDCG by 0.01. Because prices and stock are unrelated to the relevance labels in this data, the difference between the two filters comes from how many products each one removes. A boost costs almost nothing at small multipliers, and its cost grows with the multiplier.

{{< chart id="formula-boosting/filter-vs-boost" caption="Change in nDCG@10 for a boost, by weight multiplier, and for a filter, which has no weight and stays flat. Both the price range and the stock status are unrelated to relevance in this data." >}}

Start a boost at a multiplier between 0.1 and 0.2 and raise the multiplier only while relevance holds. In the chart of relevance cost, the boost lines stay near zero at small multipliers and drop at large ones.

The price result needs one caveat: WANDS has no prices, so its relevance labels were written without any shopper budget in mind. nDCG penalizes a filter for removing products that the labels rate as relevant, even though a shopper with a budget would not consider products outside the range relevant. The measured cost of the price filter therefore likely overstates the cost for real shoppers, and a test with your own labels or an A/B test shows what a price filter costs on your catalog.

A price range that the shopper selects in the interface is a different case from the inferred range in our benchmark, because the shopper asked for the exclusion, and a filter is then the right tool. Shoppers who sort by price after choosing a range need the same prefetch filter, followed by `order_by` on the candidates, and the [hybrid queries documentation](/documentation/search/hybrid-queries/#sort-results-by-a-payload-field) shows both steps, including the range index that `order_by` requires.

A filter also has a failure mode that a boost lacks: a narrow filter can leave fewer candidates than a results page needs. In our run, the price filter returned fewer than 10 products for 52 of 379 queries. In production, run your most selective filter on real queries and count the results. If too few remain to fill a page and the constraint allows some slack, use a boost instead.

Put each filter in the prefetches, so that the 100 candidates already satisfy it. The following function builds a dense prefetch that keeps only products that ship to a country, and the sparse prefetch needs the same filter:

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

Price and stock are facts about a product, while personalization and freshness are bets: boosting the shopper's favorite color or boosting recently added products assumes that the shopper wants those products.

For personalization, we boosted products that share the shopper's favorite attribute, such as color or material. We generated shopper profiles at three strengths: unrelated to the query's relevant products, half of the profiles related, and all profiles related. The formula and the weights stayed the same in all three runs.

The boost multiplies a condition on the product's attributes by a weight, so products that carry the shopper's favorite attribute receive the boost and other products do not:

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

With an unrelated signal, a multiplier of 0.1 had no visible effect, a multiplier of 0.2 lowered nDCG by 0.006, and a multiplier of 2 lowered nDCG from 0.74 to 0.59. With a closely related signal, nDCG rose by 0.015 at a multiplier of 0.1 and by 0.037 at a multiplier of 1. With a weakly related signal, nDCG showed no clear gain up to a multiplier of 0.2 and fell from a multiplier of 0.5.

The business metric rose in all three cases while relevance did not. The share of top-10 products with the favorite attribute doubled at a multiplier of 0.2, from 14% to 28%, even with the unrelated signal. A rising business metric therefore shows only that the formula executes as written. To know that shoppers see relevant products, measure relevance alongside the business metric.

### Freshness

A freshness boost gives the largest bonus to products added today and shrinks that bonus as products age. We used an exponential decay on the `created_at` field, and its `scale` parameter sets the fade length: the age at which the bonus drops to half (`midpoint` of 0.5). A short `scale` rewards only the newest products, while a long `scale` spreads the bonus over products added in the last several months.

The following function builds the boost. For datetime fields, `scale` is given in seconds, so the function converts the fade length from days:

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

In our data, new products were more likely to be relevant, and a freshness boost still improved relevance only slightly. The boost did fill the top 10 with more new products, so it changes which products shoppers see more than it improves the match with their query. A long fade is the safer choice when you raise the weight, because the chart shows that long fades lose less relevance than short fades.

{{< chart id="formula-boosting/freshness-fade" caption="Change in nDCG@10 when boosting recently added products, by weight multiplier, for four fade lengths. New products are more likely to be relevant in this data, and slower fades lose less relevance at large weights." >}}

Keep personalization and freshness boosts at a multiplier of 0.2 or lower until your own data shows that the signal predicts relevance, and measure relevance before raising the multiplier further.

## A Pool of 100 Candidates Is Enough for the Top 10

A formula reorders only the candidates that the prefetch returns. We ran the same boost, with a multiplier of 0.2, over pools of 50, 100, 200, and 500 candidates. nDCG changed by less than 0.003, and the share of matching products in the top 10 changed by less than 0.01. At modest weights, a boost reorders products that were already close in score, so a product that retrieval ranks 300th has little-to-no chance of reaching the top 10.

{{< chart id="formula-boosting/candidate-pool" caption="nDCG@10 and the share of the top 10 that matches the shopper, for pools of 50 to 500 candidates at a multiplier of 0.2. Both lines stay flat as the pool grows, for an unrelated and for a closely related profile signal." >}}

Two consequences follow: from 50 candidates up, a bigger pool barely moves the top 10, so a pool of 100 candidates is enough at the recommended weights, and adding candidates does not repair a boost that performs badly. When an important product never appears, check retrieval and filters before the formula, and see the [candidate depth guide](/documentation/search-tuning/candidate-depth/) for choosing how many candidates to fetch. A larger pool also adds latency, so measure latency before you change the pool size.

## What to Tune Next

Our benchmark used 480 queries on a mid-size catalog, with synthetic prices, shopper profiles, and dates that we could tune to test relevance signals. Real catalogs are messier, and their signals are harder to tie to relevance, so run the benchmark on your own data before you pick weights.

To try the weights on your own catalog, run the [benchmark code](https://github.com/qdrant-labs/formula-query-boosting-bench) against any Qdrant cluster on 1.19.1 or later (a free Qdrant Cloud cluster works). The [relevance documentation](/documentation/search/search-relevance/) covers every expression, and the post on [decay functions](/blog/decay-functions/) goes deeper on freshness and distance boosts.

The post [Rethink Reranking](/blog/rethink-reranking/) places formula queries among the other reranking approaches in this series. After the formula is tuned, test a reranker against your best first stage before paying for one, using the guide [When Is a Reranker Worth It?](/documentation/search-tuning/when-a-reranker-is-worth-it/). If the products you want never reach the candidate pool, revisit [candidate depth](/documentation/search-tuning/candidate-depth/).
