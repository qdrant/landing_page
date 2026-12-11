---
title: Rank Nearby Products With Geo Filters and Score Boosting
nav_title: "E-Commerce Search"
short_description: Search Wayfair products, filter nearby pickup offers, and balance relevance, free returns, and distance with Qdrant formula queries.
description: Build e-commerce search with the WANDS and Amazon Reviews 2023 datasets, a geo payload index for filtering by pickup radius, and explainable score boosting in Qdrant.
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
    url: https://colab.research.google.com/github/qdrant/examples/blob/ce5608cfb57e77ef35e52359cc350a8a328a05c1/ecommerce-search/ecommerce-search.ipynb
keywords:
  - e-commerce search
  - score boosting
  - formula queries
  - geographic filtering
  - WANDS
  - Amazon Reviews 2023
  - geo payload index
cta: "Try pickup-aware product search on a free Cloud cluster."
---

{{< im kind="hero"
    eyebrow="E-commerce search tutorial"
    lead="A shopper wants a writing desk they can pick up nearby. Learn how to build a search system which will filter items by radius with a geo filter, rank available products by relevance and use score boosting to re-rank the results, so that popular options appear at the top."
    primary="Start the tutorial|#setup"
    secondary="Open the notebook|https://colab.research.google.com/github/qdrant/examples/blob/ce5608cfb57e77ef35e52359cc350a8a328a05c1/ecommerce-search/ecommerce-search.ipynb"
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/hero-map"
    width="100%" ratio="580 / 551"
>}}
![A map of Amsterdam with a shopper pin, a 15-kilometer pickup radius, and simulated pickup offers sized by score. The five best offers are numbered, and hovering a number opens a preview of its product.](/articles_data/ecommerce-search/hero-map.png)
{{< /island >}}

{{< im kind="end-hero" >}}

{{< im kind="section"
    id="idea"
    eyebrow="The idea"
    title="Filter by Distance, Then Boost by Preference"
    intro="A geo filter removes offers outside the shopper's radius, score boosting reorders the offers that remain with a free-returns bonus and a proximity bonus, and a decay function turns distance into a bonus that fades smoothly."
    compact=true
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/idea-maps"
    width="100%" ratio="1110 / 481"
>}}
![Three maps of Amsterdam with simulated pickup offers. The first shows a geo filter with an adjustable radius that removes offers outside it. The second shows score boosting, where free-returns and proximity weights reorder the offers inside the radius and the top three are numbered. The third shows a decay function with an adjustable scale that fades a bonus with distance.](/articles_data/ecommerce-search/idea-maps.png)
{{< /island >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="explore"
    eyebrow="Explore the data"
    title="E-commerce Datasets"
    intro="We use two public e-commerce datasets: Wayfair WANDS and Amazon Reviews 2023. The Wayfair WANDS contains 42,994 home furnishing products with names, categories, ratings, and 233,448 human relevance judgments, so we can measure how good a ranking is. The Amazon Reviews 2023 has 80,243 clothing, shoes, and jewelry products with titles, prices, ratings, photos, and a popularity score, so we can see how filters and boosts behave on a larger catalog. Neither has pickup locations, so the tutorial simulates them by assigning each product a pickup point near one of a few hubs around Warsaw, and the maps on this page show the same idea in Amsterdam."
    glow=true
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/data-shape"
    width="100%" ratio="1110 / 533"
>}}
![The two datasets side by side. Wayfair WANDS has 42,994 products, shown as a category drill-down that marks the products judged for the writing desk query. Amazon Reviews 2023 has 80,243 products in a scatter colored by category group.](/articles_data/ecommerce-search/data-shape.png)
{{< /island >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="setup"
    eyebrow="Step 1"
    title="Setting up the Search Engine"
    compact=true
>}}

In the [companion notebook](https://colab.research.google.com/github/qdrant/examples/blob/ce5608cfb57e77ef35e52359cc350a8a328a05c1/ecommerce-search/ecommerce-search.ipynb), `wands_pickup` holds 1,123 points from BGE small and `amazon_pickup` holds 80,243 points from all-MiniLM-L6-v2, both with 384 dimensions and cosine distance. We keep them apart because the models place products in different spaces and the payloads differ, although one model would let a single collection with a `dataset` field work. Both fit in RAM on one shard, with about 2 MB and 120 MB of vectors. Create the payload indexes before uploading, then call `upload_collection`, which batches for you.

<div style="height: 3.5rem" aria-hidden="true"></div>

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="setup" >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="filter"
    eyebrow="Step 2"
    title="Nearby Pickup with Geo Filter"
    intro="A geo filter turns a location into a hard requirement. We keep an offer only if it is in stock and its pickup point lies within 15 kilometers of the shopper, so an out-of-stock or distant offer disappears however well its product matches the query. Offers without coordinates are excluded as well. Qdrant applies the filter during the HNSW search, which is why the payload indexes exist before the upload. Move the radius in the chart to see which products drop out."
    compact=true
>}}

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
    compact=true
>}}

Score boosting reorders the eligible offers without removing any. A formula query first retrieves candidates through the geo filter, then rescores them with a bonus for each preference. The `free_returns` condition is one when it matches and zero otherwise, so offers with free returns rise while the most relevant offers stay near the top. In the lab, the Dells writing desk takes first place because its free returns and closer pickup outweigh a small similarity deficit, and all five results stay Exact. Move the weights to see how far a bonus can reorder the list.

{{< island
    path="content/documentation/headless/ecommerce-search/score-lab"
    width="100%" ratio="1110 / 756"
>}}
![Eight ranked writing desks with stacked score bars for similarity, free-returns bonus, and proximity bonus, next to the Gaussian proximity decay curve and an NDCG@5 readout.](/articles_data/ecommerce-search/score-lab.png)
{{< /island >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="decay"
    eyebrow="Step 4"
    title="Fade the Bonus With a Decay Function"
    intro="A radius is a hard boundary, and a decay function gives a gradual preference inside it."
    compact=true
>}}

A Gaussian decay turns the distance from `GeoDistance` into a bonus between one and zero. The `scale` is the distance where the bonus reaches the `midpoint`, so with 5,000 meters and 0.5, an offer five kilometers away gets half of the bonus. The weight map shows what each weight pair changes in the top five: with the tutorial weights, the median pickup distance falls from 9.4 to 0.6 kilometers at a cost of 0.056 in mean similarity. Recalibrate when the model changes.

{{< island
    path="content/documentation/headless/ecommerce-search/boost-tuner"
    width="100%" ratio="1110 / 741"
>}}
![A heat map of free-returns weight against proximity weight colored by the similarity given up in the top five for the writing desk query, next to a rank-flow chart that connects each product's similarity-only rank to its rank after boosting.](/articles_data/ecommerce-search/boost-tuner.png)
{{< /island >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="evaluate"
    eyebrow="Step 5"
    title="Evaluate the Result Quality"
    compact=true
>}}

To evaluate the quality of the returned results we score the top five recommendations against the WANDS labels. We use NDCG@5, which rewards relevant products near the top and reaches 1.0 when no better five eligible products exist under the labels. All our rankings score 1.0 because every top-five product is Exact, and the labels say nothing about pickup convenience, so tune on development queries and confirm on held-out ones. Also check candidate coverage, since a formula rescores only prefetched points.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="hyperbolic"
    eyebrow="Aside"
    title="Use the Category Path as a Filter or a Boost"
    compact=true
>}}

Product catalogs are hierarchies, and every WANDS product sits at the end of a path such as Furniture / Office Furniture / Desks. A tree multiplies at every level, so its deepest levels hold most of the nodes, and in a flat plane those levels get squeezed together because the room around a point grows only with the square of the distance. In hyperbolic space the room grows exponentially toward the edge, which matches how a tree grows, and the Poincaré disk shows all of it in a finite picture in which the rim is infinitely far away and every step toward it makes things look smaller. That makes hyperbolic embeddings an interesting choice to test on catalogs with deep category trees, such as WANDS, or on the department and group structure of the Amazon slice. In [Qdrant's experiments](https://qdrant.tech/articles/hyperbolic-embeddings-qdrant/) on the Google Product Taxonomy, a 5-dimensional hyperbolic embedding recovered category parents better than a 50-dimensional Euclidean one, but only when the hierarchy is what you search on, so shoppers who type product names are usually better served by a flat model.

{{< island
    path="content/documentation/headless/ecommerce-search/hyperbolic-tree"
    width="100%" ratio="1110 / 582"
>}}
![The WANDS category tree drawn on a Poincaré disk, with the categories that hold the writing desk products highlighted in teal.](/articles_data/ecommerce-search/hyperbolic-tree.png)
{{< /island >}}

The disk is a layout of the real category tree and no learned embedding, although research on [Poincaré embeddings](https://arxiv.org/abs/1705.08039) by Nickel and Kiela reported that hierarchies such as WordNet fit in far fewer dimensions in hyperbolic space than in Euclidean space. For an interactive walk through the geometry itself, see [Walk in Hyperbolic Space](https://walk-in-hyperbolic.space/).

**What it means for this tutorial.** Qdrant collections use the `Dot`, `Cosine`, `Euclid`, or `Manhattan` distance, so the tutorial does not use hyperbolic vectors, but you can still use the hierarchy today by storing the category path as a keyword array in the payload and then filtering on a category or adding a term for it to a formula. If you want hyperbolic embeddings, one option is to retrieve candidates with a standard metric and rerank them on the client with the hyperbolic distance, which we have not tested here, so measure it on your own queries before relying on it.

{{< im kind="end-section" note="Layout and counts come from the WANDS category hierarchy, keeping categories with at least 60 products and four levels. Positions are computed, not learned." >}}

{{< im kind="section"
    id="next"
    eyebrow="Next steps"
    title="Take It to a Real Catalog"
    intro="The bucket also holds neural sparse, CLIP, and ColBERT representations, joined by `asin`. Inspect the README and each folder's `meta.json` before combining them, and account for missing vectors."
    compact=true
    sub=true
>}}

For either dataset, get up-to-date stock and location data from your inventory system. Index offer-level coordinates and stock, deduplicate products when several stores carry them, and keep hard requirements in filters. Evaluate candidate recall, ranking metrics, and latency over representative held-out queries, and recalibrate weights after changing the embedding model, distance metric, or retrieval strategy.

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
