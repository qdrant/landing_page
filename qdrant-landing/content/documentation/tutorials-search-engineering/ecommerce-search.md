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
    url: https://colab.research.google.com/github/qdrant/examples/blob/5dbae1d154e0932151c6a8faa3d90c4fcdcb7269/ecommerce-search/ecommerce-search.ipynb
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
    eyebrow="Tutorial · E-commerce search"
    lead="A shopper wants a writing desk they can pick up nearby. Learn how to build a search system which will filter items by radius with a geo filter, rank available products by relevance and use score boosting to re-rank the results, so that popular options appear at the top."
    primary="Start the tutorial|#setup"
    secondary="Open the notebook|https://colab.research.google.com/github/qdrant/examples/blob/5dbae1d154e0932151c6a8faa3d90c4fcdcb7269/ecommerce-search/ecommerce-search.ipynb"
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
    intro="Decide how the cluster, the points, the embedding model, and the upload method fit your data before the first query. The notebook makes these choices for both datasets."
    compact=true
>}}

Follow along in the [companion notebook](https://colab.research.google.com/github/qdrant/examples/blob/5dbae1d154e0932151c6a8faa3d90c4fcdcb7269/ecommerce-search/ecommerce-search.ipynb), which runs on a CPU and starts a local Qdrant server, so it needs no account, GPU, or Docker. On a real cluster you make the same choices: use one collection per search use case, put vectors on disk with the `cold` memory tier when they do not all fit in RAM, and choose the shard count from the write parallelism you need, since two to four shards per machine is a reasonable start.

Each product becomes one point, made of its dataset ID, one vector, and a flat payload with the fields that queries use: `in_stock`, `free_returns`, and a `pickup_location` object with `lat` and `lon`. Relevance labels stay out of the payload.

The embedding model fixes the vector size and the distance, so the collection has to match it. For WANDS we embed each product's name and description with BGE small English v1.5, which has 384 dimensions, using `passage_embed` for products and `query_embed` for the query, and we create a cosine collection. The Amazon slice arrives with vectors from all-MiniLM-L6-v2, which also has 384 dimensions but is not interchangeable with BGE, so embed shopper queries with the model that produced the stored vectors. Keep operational fields out of the text you embed.

Create the payload indexes before the upload, because Qdrant adds extra HNSW links for every indexed field while it builds the graph, and a field that you index later falls back to slower query-time strategies until the graph is rebuilt.

For the upload, `upsert` sends one request and leaves the batching to you, whereas `upload_points` and `upload_collection` batch, retry, and can run parallel workers in the Python client. `upload_collection` takes the vectors, payloads, and IDs as separate columns, so a NumPy array goes in without building a `PointStruct` per product. Both datasets are arrays, so we use `upload_collection` with a batch size of 256, and for large uploads we would set `parallel` to two to four. The call returns before indexing finishes, so check for a green collection status before you measure anything, as the notebook does for the 152 MB Amazon slice that Step 6 uses and that you can skip on a first pass.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="setup" >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="filter"
    eyebrow="Step 2"
    title="Require Stock and Nearby Pickup With a Geo Filter"
    intro="A filter decides which offers are eligible at all. Require that an offer is in stock and within 15 kilometers of the shopper, and apply the same filter in every query that retrieves candidates."
    compact=true
>}}

The notebook first ranks every product by similarity alone, because boosting cannot recover a suitable product that candidate retrieval missed, and reading the top results before adding any rules shows what the boost has to work with. The snippet then combines a match on `in_stock` with a `geo_radius` condition on `pickup_location` in one `Filter`, and with it in place an out-of-stock or distant offer disappears however well its product matches. The geographic condition also excludes offers without coordinates, so a missing location cannot silently earn the maximum proximity bonus. Apply the same filter in the prefetch of every formula query so that candidate retrieval spends its budget on eligible offers.

On this small pool the notebook runs the filter with `exact=True`. On a larger catalog Qdrant applies it during the HNSW search, which works because the payload indexes exist before the upload, and its query planner estimates how many points match to choose a strategy, so you write the same filter either way. If a delivery zone is not a circle, replace `geo_radius` with a `geo_polygon` or `geo_bounding_box` condition on the same indexed field.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="filter" >}}

The filter works like a cliff, since an offer at 14.9 kilometers keeps its full score and one at 15.1 kilometers disappears. Switch between the two views in the chart to compare it with a fading bonus, which Step 4 introduces, on the same 933 in-stock desks, which stack in columns because the simulated pickup locations are a handful of fixed points.

{{< island
    path="content/documentation/headless/ecommerce-search/filter-vs-boost"
    width="100%" ratio="1110 / 774"
>}}
![A scatter of in-stock writing desks by pickup distance and similarity. A red radius line cuts off every product beyond it, and the best dropped product is circled. A second view shows the decay lowering the score of farther products instead of removing them.](/articles_data/ecommerce-search/filter-vs-boost.png)
{{< /island >}}

With the radius alone the shopper has to choose between a long list with no sense of distance and a short list that hides good products just past the line. We therefore keep the radius as the requirement and use score boosting for the preferences.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="boost"
    eyebrow="Step 3"
    title="Boost the Score With Free Returns"
    intro="A preference should reorder the eligible offers and not remove any. Add a free-returns bonus to the similarity score with a formula query, then try other weights in the lab."
    compact=true
>}}

A formula query works in two stages. The `prefetch` retrieves candidates using the search vector and the eligibility filter, and the formula then calculates a new score for each candidate so that Qdrant can return the highest ones. Keeping the formula's `$score`, which is the prefetch score, in the sum preserves the relevance signal. A payload condition such as `free_returns` evaluates to one when it matches and to zero otherwise, so multiplying it by a weight sets the maximum bonus, and an offer without free returns stays eligible and simply receives no bonus. The free-returns flag is simulated metadata that is independent of the human relevance labels.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="returns" >}}

The lab adds the proximity bonus from Step 4 as well, so set that weight to zero to see the free-returns bonus alone, and set both to zero to recover the similarity order.

{{< island
    path="content/documentation/headless/ecommerce-search/score-lab"
    width="100%" ratio="1110 / 756"
>}}
![Eight ranked writing desks with stacked score bars for similarity, free-returns bonus, and proximity bonus, next to the Gaussian proximity decay curve and an NDCG@5 readout.](/articles_data/ecommerce-search/score-lab.png)
{{< /island >}}

The Dells writing desk moves into first place once the bonuses are added. The desk that led the similarity ranking still has the higher similarity, but its simulated offer has no free returns and sits 6.5 kilometers away, while the Dells desk offers free returns from a much closer pickup point, and together those bonuses outweigh its small similarity deficit. WANDS labels every judged product Exact, Partial, or Irrelevant for the query, and all five combined results are Exact, so the rank change shows that the preferences affected the ordering without showing, by itself, that the products became more relevant. The NDCG@5 readout in the lab scores the top five against those labels, and Step 5 explains how.

{{< im kind="end-section" note="The lab recomputes the formula in your browser from the notebook's real similarities and simulated offers. With the tutorial weights it reproduces the notebook's scores." >}}

{{< im kind="section"
    id="decay"
    eyebrow="Step 4"
    title="Fade the Bonus With a Decay Function"
    intro="A radius is a hard boundary, and a decay function gives a gradual preference inside it. Turn the distance into a bonus that fades smoothly and add it to the formula."
    compact=true
>}}

For proximity, `GeoDistance` measures the meters between the shopper and the offer, and a Gaussian decay converts that distance into a value between zero and one. The `scale` is the distance at which the decay reaches the `midpoint`, which makes it a gentle slope and not a cutoff, so with a scale of 5,000 meters and a midpoint of 0.5, an offer five kilometers away receives half of the bonus. The decay never removes anything and charges a little more for each extra kilometer. The distance is geographic and says nothing about driving time or a delivery promise.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="combined" >}}

The notebook also displays similarity, distance, each contribution, and the final score for every result, and it checks that its own reconstruction of the contributions agrees with Qdrant's score. Next, tune the weights, which decide how much a preference can overrule similarity. The weight map evaluates every pair of weights on this one query, and the color of each cell shows one measure of the top five: the similarity given up, the median pickup distance, the number of free-returns offers, or how many products are new compared with the similarity-only top five. Click, drag, or use the arrow keys to pick a pair, and the rank-flow chart shows where every product moves.

{{< island
    path="content/documentation/headless/ecommerce-search/boost-tuner"
    width="100%" ratio="1110 / 741"
>}}
![A heat map of free-returns weight against proximity weight colored by the similarity given up in the top five for the writing desk query, next to a rank-flow chart that connects each product's similarity-only rank to its rank after boosting.](/articles_data/ecommerce-search/boost-tuner.png)
{{< /island >}}

Because the labels cannot separate these weight pairs (Step 5 shows why), we judge a pair by what it changes in the top five and by the similarity it gives up. With the tutorial weights, the median pickup distance in the top five falls from 9.4 to 0.6 kilometers and all five offers have free returns, at a cost of 0.056 in mean similarity.

Raising the proximity weight further buys nothing more on those two measures, because the top five keep the same distance and returns while the similarity given up grows from 0.056 to 0.093, and beyond a weight of about 2 the top five stop changing at all. A good choice sits in the corner of the map where the preference is already satisfied and the cost has not started to climb, and you should confirm it on more queries before trusting it. The example weights are starting points for this query and score distribution, so recalibrate them whenever you change the embedding model or introduce a different score scale, such as hybrid fusion.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="evaluate"
    eyebrow="Step 5"
    title="Evaluate the Result Quality"
    intro="Score the top five against the WANDS labels, and check that the prefetch leaves enough candidates."
    compact=true
>}}

We use NDCG@5, which rewards relevant products near the top and reaches 1.0 when no better five eligible products exist under the labels. All our rankings score 1.0 because every top-five product is Exact, and the labels say nothing about pickup convenience, so tune on development queries and confirm on held-out ones. Also check candidate coverage, since a formula rescores only prefetched points. The notebook has the full code for both checks.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="popularity"
    eyebrow="Step 6"
    title="Boost With Real Popularity at Scale"
    intro="Apply the same two-stage pattern to the Amazon slice, where a real popularity field replaces the simulated free-returns flag and the HNSW search runs behind the geo filter."
    compact=true
>}}

The [bucket of Amazon Reviews 2023 product embeddings](https://huggingface.co/buckets/itsclelia/amazon-reviews-2023-embeddings), built from the Clothing, Shoes, and Jewelry category of the McAuley Lab dataset, holds about 5.78 million pre-embedded products, and the notebook downloads a single 152 MB slice with about 80,000 of them and verifies its checksum. Each product has a title, brand, category, price, average rating, a stock count, and a normalized popularity score called `pop_norm`, so the stock count drives the stock requirement and `pop_norm` drives a score bonus. The notebook creates the geo and Boolean payload indexes before it uploads the vectors, as in Step 1, and assigns simulated pickup coordinates around the same Warsaw hubs. In our run, 61,519 in-stock products fell within 15 kilometers of central Warsaw, and the filtered HNSW search and an exact search under the same filter returned the same top 10 for the query "waterproof hiking jacket for men", which is one query on one slice and therefore a sanity check and no recall benchmark.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="amazon-boost" >}}

The notebook reconstructs each bonus in Python and asserts that the sum matches Qdrant's score, and it lists the popularity weight, the proximity weight, and the prefetch limit. The top result is a Mountain Hardwear men's waterproof rain jacket whose similarity of 0.78 gains a popularity bonus of 0.035 and a much smaller proximity bonus, and the same bonuses lift two products that ranked seventh and ninth by similarity alone into the top five, because the similarity differences among the leading results are small.

These weights are starting points for this query and slice, and different embedding models produce cosine scores with different spreads, so calibrate them for each model instead of copying the WANDS weights. Some products share a title across distinct product IDs, so deduplicate before showing results to shoppers. This slice has no human judgments, so the scores cannot tell you whether the reordering serves shoppers better and this step demonstrates the mechanism only. What you can check against ground truth is the retrieval itself, because an exact search under the same filter shows how closely the approximate index follows the true nearest neighbors.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="hyperbolic"
    eyebrow="Aside"
    title="Use the Category Path as a Filter or a Boost"
    intro="Product catalogs are hierarchies, and every WANDS product sits at the end of a path such as Furniture / Office Furniture / Desks. Drag the disk to walk through that tree, and use its category path as a payload field."
    compact=true
>}}

A tree multiplies at every level, so its deepest levels hold most of the nodes, and in a flat plane those levels get squeezed together because the room around a point grows only with the square of the distance. In hyperbolic space the room grows exponentially toward the edge, which matches how a tree grows, and the Poincaré disk shows all of it in a finite picture in which the rim is infinitely far away and every step toward it makes things look smaller.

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
