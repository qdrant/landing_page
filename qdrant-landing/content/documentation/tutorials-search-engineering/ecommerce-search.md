---
title: Rank Nearby, In-Stock Products With Geo Filters and Score Boosting
nav_title: "E-Commerce Search"
short_description: Filter nearby pickup offers and balance relevance, free returns, and distance with Qdrant formula queries.
description: Build e-commerce search on the Wayfair WANDS dataset. Filter offers by pickup radius with a geo payload index, then boost scores with a formula you can inspect.
layout: immersive
weight: 17
author: Ewa Szyszka
author_link: https://github.com/ESzyszka
aliases:
  - /documentation/tutorials-search-engineering/film-location-search/
goal: Search Quality
stack:
  - Python
  - FastEmbed
example_resources:
  - label: Open Notebook
    url: https://colab.research.google.com/github/qdrant/examples/blob/ee46e983b8b052501bca3703bf6f87990967364d/ecommerce-search/ecommerce-search.ipynb
keywords:
  - e-commerce search
  - score boosting
  - formula queries
  - geographic filtering
  - WANDS
  - geo payload index
cta: "Try pickup-aware product search on a free Cloud cluster."
---

{{< im kind="hero"
    eyebrow="E-commerce search tutorial"
    lead="A shopper wants a writing desk they can pick up nearby. Filter offers by pickup radius, then boost the remaining offers with a free-returns bonus and a distance bonus. Finally, check the result against exact search and human relevance labels."
    primary="Start the tutorial|#setup"
    secondary="Open the notebook|https://colab.research.google.com/github/qdrant/examples/blob/ee46e983b8b052501bca3703bf6f87990967364d/ecommerce-search/ecommerce-search.ipynb"
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/hero-map"
    width="100%" ratio="580 / 551"
>}}
![A map of Amsterdam with a shopper pin, a 15-kilometer pickup radius, and simulated pickup offers sized by score. The five best offers are numbered, and hovering a number opens a preview of its product.](/articles_data/ecommerce-search/hero-map.png)
{{< /island >}}

{{< im kind="end-hero" >}}

{{< im kind="section"
    id="goals"
    eyebrow="Goals"
    title="What You Will Build"
    intro="A product search over the [Wayfair WANDS dataset](https://github.com/wayfair/WANDS) that you can run from this page. The code was tested with Qdrant 1.20.2, qdrant-client 1.20.0, FastEmbed 0.8.0, and Python 3.12."
    compact=true
>}}

By the end you will be able to do four things:

- **Filter** offers with a geo payload index and a `geo_radius` condition, so out-of-stock offers, offers beyond the pickup radius, and offers without coordinates never reach the ranking.
- **Boost** the score of the eligible offers with a formula query, so offers with free returns rise.
- **Decay** a distance bonus with a Gaussian function, so closer pickup points earn more and the bonus fades smoothly instead of ending at a boundary.
- **Evaluate** retrieval accuracy against exact search under the same filter, and shopper relevance against human labels, as two separate questions.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="idea"
    eyebrow="The idea"
    title="Filter by Distance, Then Boost by Preference"
    intro="A geo filter excludes the offers outside the shopper's radius and leaves the scores of the others unchanged. Score boosting then adds bonuses to the scores of the remaining offers, and a decay function turns distance into a bonus that fades smoothly."
    compact=true
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/idea-maps"
    width="100%" ratio="1110 / 492"
>}}
![Three maps of Amsterdam with simulated pickup offers. The first shows a geo filter with an adjustable radius that removes offers outside it. The second shows score boosting, where free-returns and proximity weights reorder the offers inside the radius and the top three are numbered. The third shows a decay function with an adjustable scale that fades a bonus with distance.](/articles_data/ecommerce-search/idea-maps.png)
{{< /island >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="explore"
    eyebrow="Explore the data"
    title="The WANDS Dataset"
    intro="[Wayfair WANDS](https://github.com/wayfair/WANDS) has 42,994 home furnishing products and 233,448 human relevance judgments. Each judgment labels a product Exact, Partial, or Irrelevant for a query, so we can measure how good a ranking is. We use the 1,123 products judged for the query writing desk. WANDS supplies the products and the labels, so we simulate stock, returns, and pickup points from the product ID. The maps on this page show the same idea in Amsterdam, while the steps and the notebook use simulated pickup points in Warsaw."
    glow=true
>}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="setup"
    eyebrow="Step 1"
    title="Set Up the Search Engine"
    compact=true
>}}

The next steps need a Qdrant server and six inputs: `client`, `query_vector`, `ids`, `vectors`, `payloads`, and `label_by_id`, which maps a product ID to its WANDS label. Each payload holds `product_name`, `product_description`, and three simulated fields:

- `in_stock` marks whether the offer is available to buy.
- `free_returns` marks whether the shopper can return it for free.
- `pickup_location` is where the shopper can collect it, one of eight points around Warsaw. A few products have none.

Embed each product as its name, a period, and its description with `BAAI/bge-small-en-v1.5` in FastEmbed, which gives 384 dimensions. Then create the collection with cosine distance, create the payload indexes before the upload, and upload the points.

You can write the data preparation yourself or hand it to a coding agent.

{{< prompt "prepare-the-wands-collection" >}}

<div style="height: 1.5rem" aria-hidden="true"></div>

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="setup" >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="filter"
    eyebrow="Step 2"
    title="Filter Offers by Pickup Radius"
    intro="A filter is a hard requirement. It decides which offers are eligible and never changes a score: an offer either passes every condition or is excluded."
    compact=true
>}}

Our filter excludes an offer that is out of stock, an offer whose pickup point is more than 15 kilometers from the shopper, and an offer without coordinates. Qdrant applies the filter during the HNSW search, using the payload indexes from Step 1. Every offer that passes keeps its cosine similarity as its score. Move the radius in the chart to see which products drop out.

<div style="height: 1.5rem" aria-hidden="true"></div>

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="filter" >}}

{{< island
    path="content/documentation/headless/ecommerce-search/filter-vs-boost"
    width="100%" ratio="1110 / 776"
>}}
![A scatter of in-stock writing desks by pickup distance and similarity, next to a map of simulated pickup points around Amsterdam. A radius slider sets the cutoff. Every product beyond the radius is grayed out on both views, the top three results are numbered, and the best dropped product is circled.](/articles_data/ecommerce-search/filter-vs-boost.png)
{{< /island >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="boost"
    eyebrow="Step 3"
    title="Boost the Score With Free Returns"
    intro="Score boosting changes the score of eligible offers and never removes one."
    compact=true
>}}

A formula query rescores the points that a prefetch returns. Here the prefetch applies the Step 2 filter and keeps every eligible offer, and the formula is `$score + 0.08 × free_returns`. The `$score` is the cosine similarity from the prefetch, and the `free_returns` condition is 1 when it matches and 0 otherwise. An offer with free returns therefore gains 0.08, and it overtakes a more similar offer only when the similarity gap is smaller than that bonus.

<div style="height: 1.5rem" aria-hidden="true"></div>

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="returns" >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="decay"
    eyebrow="Step 4"
    title="Fade the Bonus With a Decay Function"
    intro="A radius excludes offers, and a decay function only changes their scores."
    compact=true
>}}

`GeoDistance` computes the distance in meters from the shopper to an offer's `pickup_location`, and a Gaussian decay turns that distance into a number from 1 down to 0. The decay is 1 at the shopper and falls smoothly. The lab draws the equivalent form 0.5^((distance / scale)^2), which gives the same values. The `scale` is the distance at which the decay equals the `midpoint`, so with 5,000 meters and 0.5, an offer 5 kilometers away gets half of the bonus and an offer 10 kilometers away gets 0.0625 of it. The bonus is the proximity weight times the decay. The next snippet puts both bonuses into one formula, and the lab shows how each term moves the score. Change the weights and watch which offers rise.

<div style="height: 1.5rem" aria-hidden="true"></div>

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="combined" >}}

{{< island
    path="content/documentation/headless/ecommerce-search/score-lab"
    width="100%" ratio="1110 / 870"
>}}
![Eight ranked writing desks with stacked score bars for similarity, free-returns bonus, and proximity bonus, a formula line that shows the score of the first result as a sum, and the Gaussian proximity decay curve with an NDCG@5 readout.](/articles_data/ecommerce-search/score-lab.png)
{{< /island >}}

With the tutorial weights of 0.08 and 0.15, the Dells writing desk takes first place because its free returns and closer pickup outweigh a small similarity deficit, and all five results carry the WANDS label Exact. Recalibrate the weights when you change the embedding model, because a bonus of 0.08 is worth more or less depending on how widely its similarity scores spread.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="evaluate"
    eyebrow="Step 5"
    title="Evaluate the Result Quality"
    intro="Two questions need two measurements: whether Qdrant retrieves the right candidates, and whether those candidates are what a shopper wants."
    compact=true
>}}

**Retrieval accuracy** asks whether the approximate search returns the points that an exact search would return under the same filter. We run the filtered query with the default search parameters and with `exact=True`, and compare the two top-five lists as recall@5.

<div style="height: 1.5rem" aria-hidden="true"></div>

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="accuracy" >}}

This collection has 1,123 points, so Qdrant can scan it fully and the recall is 1.0. The check becomes informative on a larger catalog, where the HNSW graph is used, and it covers the retrieval stage only. A formula rescores only the points that the prefetch returned, so the prefetch `limit` must cover every offer you want to promote. With a prefetch of three instead of all 1,123 points, all three top results from the full run are missing.

**Shopper relevance** asks whether the ranked products suit the shopper, and only human labels can answer it. We score the top five against the WANDS labels with NDCG@5, which rewards relevant products near the top and reaches 1.0 when no better five eligible products exist under the labels.

<div style="height: 1.5rem" aria-hidden="true"></div>

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="relevance" >}}

Both rankings score 1.0 because every top-five product carries the label Exact, so the labels cannot separate them. The labels also say nothing about pickup convenience or returns, which are simulated fields. Tune the weights on development queries and confirm them on held-out ones.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="next"
    eyebrow="Next steps"
    title="Work with Your Custom Data"
    intro="Only the data preparation in Step 1 changes for your own catalog."
    compact=true
    sub=true
>}}

Prepare one record for each offer, which is a product at one pickup location, with a stable ID, the text to embed, and a flat payload of the fields you filter or boost on. Create the payload indexes before the upload, check the point count, and add the geo filter and then each boost one at a time. The notebook also repeats the steps on 80,243 Amazon products as an optional extra.

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Reference" title="Geo Search" >}}

Every shape and distance-based ranking: the [geo search reference](/documentation/search/geo-search/). To see why filters need geo-aware indexing, work through the [geo-filtered vector search tutorial](/documentation/tutorials-search-engineering/geo-search/).

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Reference" title="Score Boosting" >}}

The [score boosting reference](/documentation/search/search-relevance/) describes the supported expressions, and the [query-stage documentation](/documentation/search/hybrid-queries/) explains how prefetches feed a later query.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Tutorial" title="Sparse Embeddings on ESCI" >}}

For a broader e-commerce retrieval lesson, continue with [fine-tuning sparse embeddings on Amazon ESCI](/documentation/tutorials-search-engineering/sparse-embeddings-ecommerce-part-1/).

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

{{< im kind="end-section" >}}
