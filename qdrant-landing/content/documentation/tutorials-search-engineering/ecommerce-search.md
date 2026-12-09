---
title: Rank Nearby, In-Stock Products With Geo Filters and Score Boosting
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
    url: https://colab.research.google.com/github/qdrant/examples/blob/f4593907bc8a39c3c6b3d31db4556b71b1969b6f/ecommerce-search/ecommerce-search.ipynb
keywords:
  - e-commerce search
  - score boosting
  - formula queries
  - geographic filtering
  - WANDS
  - Amazon Reviews 2023
  - geo payload index
cta: "Try pickup-aware product search on a free Cloud cluster."
immersive_nav:
  - label: Live demo
    href: "#demo"
  - label: The idea
    href: "#idea"
  - label: Explore
    href: "#explore"
  - label: Filter
    href: "#search"
  - label: Boost
    href: "#boost"
  - label: Check
    href: "#check"
  - label: Scale up
    href: "#catalog"
  - label: Index
    href: "#index"
  - label: Popularity
    href: "#popularity"
  - label: Next steps
    href: "#next"
---

{{< im kind="hero"
    eyebrow="Tutorial · E-commerce search"
    lead="A shopper wants a writing desk they can pick up nearby. Require stock and a pickup radius with a geo filter. Then rank by relevance, free returns, and distance with a score formula you can inspect, on real Wayfair WANDS and Amazon Reviews 2023 products."
    primary="Try the demo|#demo"
    secondary="Open the notebook|https://colab.research.google.com/github/qdrant/examples/blob/f4593907bc8a39c3c6b3d31db4556b71b1969b6f/ecommerce-search/ecommerce-search.ipynb"
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/hero-map"
    width="100%" ratio="580 / 874"
>}}
![A schematic map of Amsterdam with a shopper pin, a 15-kilometer pickup radius, and simulated pickup offers sized by score. Three steps show a plain similarity search, the geo filter that keeps only nearby in-stock offers, and the score boost that moves nearer offers up the top five.](/articles_data/ecommerce-search/hero-map.png)
{{< /island >}}

{{< im kind="end-hero" >}}

{{< im kind="section"
    id="demo"
    eyebrow="Live demo"
    title="See Each Desk on the Map and by Meaning"
    intro="Every product has a place on the map and a place in meaning, and the two are unrelated. Drag the circle, change the radius, or toggle the stock requirement. The same 1,123 real WANDS products judged for the writing desk query stay in both views, so you can see what a hard requirement removes and what ranking still has to decide."
    glow=true
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/map-and-meaning"
    width="100%" ratio="1110 / 994"
>}}
![A map of simulated pickup offers with a circular search area next to the same products placed by similarity to the query "writing desk", colored by their WANDS relevance labels.](/articles_data/ecommerce-search/map-and-meaning.png)
{{< /island >}}

{{< im kind="end-section" note="Product names, relevance labels, and similarities are real WANDS data and BGE small English v1.5 vectors. Pickup locations, stock, and free returns are simulated for this tutorial, so they do not describe Wayfair's stores or inventory." >}}

{{< im kind="section"
    id="idea"
    eyebrow="The idea"
    title="Filter on What Shoppers Require, Then Boost What They Prefer"
    intro="A shopper can pick up a product only if it is in stock and close enough. Among the products that qualify, free returns and a shorter trip make a good match better. Qdrant expresses the two with different tools."
    align="split"
    compact=true
>}}

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Filter" title="Require Stock and Radius in the Filter" >}}

Stock and a pickup radius are conditions in a filter. An offer that fails them disappears, however well its product matches. A score bonus cannot bring it back.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Formula" title="Add Preferences as Score Bonuses" >}}

Free returns and a closer pickup point add a bonus to the vector similarity. The offer stays eligible and only moves up the ranking. Cap each bonus with a weight you choose.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Prefetch" title="Prefetch Enough Candidates" >}}

The prefetch is the first stage of a formula query, a search that retrieves the candidates the formula then rescores. A formula can rescore only those candidates, so a good offer outside the candidate set cannot enter the final results, and the prefetch limit matters.

{{< im kind="end-cell" >}}

{{< im kind="strip" >}}

**Requirements decide who is eligible. Preferences decide the order.** Keep each in the place where you can see and tune it.

{{< im kind="end-strip" >}}

{{< im kind="end-cells" >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="explore"
    eyebrow="Explore the data"
    title="Know the Shape of the Data Before You Filter It"
    intro="A filter or a boost only makes sense once you know how big the data is and what each dataset can measure. Here are the two datasets this tutorial uses."
    glow=true
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/data-shape"
    width="100%" ratio="1110 / 645"
>}}
![The two datasets side by side. Wayfair WANDS has 42,994 products, 480 queries, and 233,448 human judgments, with a category drill-down that marks the products judged for the writing desk query. Amazon Reviews 2023 (Clothing, Shoes, and Jewelry) has 80,243 products in a scatter colored by category group, with no relevance labels.](/articles_data/ecommerce-search/data-shape.png)
{{< /island >}}

WANDS has human judgments, so we can score a ranking against them, but only within one judged pool. The Amazon Reviews 2023 slice is larger and has photos, prices, and popularity, but no relevance labels, so it shows how filters and boosts move a ranking and leaves open whether shoppers would prefer the new order. Neither dataset has locations, so the tutorial simulates them.

{{< im kind="end-section" note="WANDS counts come from the public product, query, and label files. Amazon figures describe slice-000 of the `amzn` folder, and the scatter keeps about 13% of the variance of its 384-dimensional vectors. Photos load from Amazon's image CDN when you hover." >}}

{{< im kind="section"
    id="search"
    eyebrow="Step 1"
    title="Search, Then Require Stock and Nearby Pickup"
    intro="Use the same embedding model for the product text and the query, and rank by similarity alone. Then require that an offer is in stock and within 15 kilometers of the shopper."
    compact=true
>}}

Follow along in the [companion notebook](https://colab.research.google.com/github/qdrant/examples/blob/f4593907bc8a39c3c6b3d31db4556b71b1969b6f/ecommerce-search/ecommerce-search.ipynb). It runs on a CPU, starts a local Qdrant server, and needs no account, GPU, or Docker. It selects the 1,123 WANDS products judged for query 418, "writing desk," embeds them with BGE small English v1.5, and adds simulated stock, pickup location, and free-returns fields. The steps and the notebook place the simulated pickup hubs in Warsaw, while the hero map shows the same idea in Amsterdam. Steps 4 and 5 use Amazon Reviews 2023, add a 152 MB download, and can be skipped on a first pass.

The notebook first ranks every product by similarity alone. Boosting cannot recover a suitable product that candidate retrieval misses, so read the top results before adding any rules.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="filter" >}}

An out-of-stock or distant offer now disappears however well its product matches, and no score bonus can bring it back. Apply the same filter in every formula query's prefetch, so candidate retrieval spends its budget on eligible offers. The geographic condition also excludes offers without coordinates, so a missing location cannot silently earn the maximum proximity bonus.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="boost"
    eyebrow="Step 2"
    title="Boost With Free Returns and Proximity"
    intro="Add a free-returns bonus and a proximity decay to the similarity score with a formula query. Then move the weights to see how each part changes the order."
    compact=true
>}}

A formula query has two stages. The `prefetch` retrieves candidates using the search vector and the eligibility filter. The formula then calculates a new score for each candidate, and Qdrant returns the highest. The formula's `$score` is the prefetch score, and keeping it in the sum preserves the relevance signal.

A payload condition such as `free_returns` evaluates to one when it matches and zero otherwise, so multiplying it by a weight sets the maximum bonus. An offer without free returns stays eligible and receives no bonus. For proximity, `GeoDistance` measures meters, and a Gaussian decay converts that distance to a value between zero and one. The `scale` is the distance where the decay reaches `midpoint`; it is not another cutoff. At a scale of 5,000 meters and a midpoint of 0.5, an offer five kilometers away receives half the bonus. This is geographic distance, not driving distance or a delivery promise. The free-returns flag is simulated metadata, independent of the human relevance labels.

The radius filter and the decay answer different questions. The filter decides whether an offer is eligible at all, so it behaves like a cliff: an offer at 14.9 kilometers keeps its full score and one at 15.1 kilometers disappears. The decay never removes anything. It slopes, so each extra kilometer costs a little. Switch between the two views in the filter-versus-boost chart and watch the same 933 in-stock desks. They stack in columns because the simulated pickup locations are a handful of fixed points.

{{< island
    path="content/documentation/headless/ecommerce-search/filter-vs-boost"
    width="100%" ratio="1110 / 774"
>}}
![A scatter of in-stock writing desks by pickup distance and similarity. A red radius line cuts off every product beyond it, and the best dropped product is circled. A second view shows the decay lowering the score of farther products instead of removing them.](/articles_data/ecommerce-search/filter-vs-boost.png)
{{< /island >}}

Keep the radius as the requirement and use the decay for the preference. If the radius is the only geographic tool, the shopper's choice is between a long list with no sense of distance and a short list that hides good products just past the line.

Combine similarity, free returns, and proximity in a formula:

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="combined" >}}

The notebook also displays similarity, distance, each contribution, and the final score for every result, and checks that its own reconstruction of the contributions agrees with Qdrant's score within numerical tolerance.

{{< island
    path="content/documentation/headless/ecommerce-search/score-lab"
    width="100%" ratio="1110 / 756"
>}}
![Eight ranked writing desks with stacked score bars for similarity, free-returns bonus, and proximity bonus, next to the Gaussian proximity decay curve and an NDCG@5 readout.](/articles_data/ecommerce-search/score-lab.png)
{{< /island >}}

The Dells writing desk moves into first place once the bonuses are added. The desk that led the eligible similarity ranking has the higher similarity, but its simulated offer has no free returns and sits 6.5 kilometers away, whereas the Dells desk has free returns and a much closer pickup point, and together those bonuses outweigh its small similarity deficit. All five combined results carry an Exact WANDS label for the writing desk query (the labels are Exact, Partial, or Irrelevant, and NDCG@5 in the lab summarizes how well the first five follow them, as Step 3 explains), so the rank change shows that the preferences affected the ordering and does not, by itself, show better product relevance. The notebook prints every contribution for a run on Qdrant 1.20.2 and lists the weights, scale, midpoint, and prefetch limit it used.

Next, tune the weights. They decide how much a preference can overrule similarity. The weight map evaluates every pair of weights on this one query. Each cell is a pair, and its color shows one measure of the top five: the similarity given up, the median pickup distance, the number of free-returns offers, or how many products are new compared with the similarity-only top five. Click or drag to pick a pair, or use the arrow keys, and the rank-flow chart shows where every product moves.


{{< island
    path="content/documentation/headless/ecommerce-search/boost-tuner"
    width="100%" ratio="1110 / 741"
>}}
![A heat map of free-returns weight against proximity weight colored by the similarity given up in the top five for the writing desk query, next to a rank-flow chart that connects each product's similarity-only rank to its rank after boosting.](/articles_data/ecommerce-search/boost-tuner.png)
{{< /island >}}

Judge a pair of weights by what it changes in the top five, because the similarity given up shows where to stop. With the tutorial weights, the median pickup distance in the top five falls from 9.4 to 0.6 kilometers and all five offers have free returns, at a cost of 0.056 in mean similarity.

Raising the proximity weight further buys nothing more on those two measures, because the top five keep the same distance and returns while the similarity given up keeps growing from 0.056 to 0.093, and beyond a weight of about 2 the top five stop changing at all. Look for the corner of the map where the preference is already satisfied and the cost has not started to climb, and confirm it on more queries before you trust it.

The example weights are starting points for this query and score distribution. A bonus that is large relative to the similarity differences can reverse many relevance decisions, so recalibrate the weights when you change the embedding model or introduce a different score scale, such as hybrid fusion.

{{< im kind="end-section" note="The lab recomputes the formula in your browser from the notebook's real similarities and simulated offers. With the tutorial weights it reproduces the notebook's scores." >}}

{{< im kind="section"
    id="check"
    eyebrow="Step 3"
    title="Check Relevance and Candidate Coverage"
    intro="Score the top five against the WANDS labels for the writing desk query (418). The audit scores every formula against the same products, so the results stay comparable."
    compact=true
>}}

First, stress the formula. Increase the proximity weight while the query, filter, and candidates stay fixed, and inspect the promoted product's description and label. The score boosting lab in Step 2 has a stress-test preset for this, and setting both bonuses to zero recovers the similarity order. The notebook runs the same experiment in code.

The audit uses NDCG@5, which rewards placing more relevant products earlier in the first five results. Exact maps to grade 2, Partial to 1, and Irrelevant to 0, and each ranking's score is divided by the best score that any five of the eligible products could reach when ordered by their WANDS labels, so 1.0 means that no better five exist under those labels. In this run the similarity-only, combined, and stress-test policies all score 1.0 because every top-five result is Exact, and the same holds for every pair of weights in the tuner, since 445 of the 812 eligible products are Exact matches and any five of them score perfectly. A proximity weight of 5 moves the McDonough table with drawer into first place without a measured relevance loss under these labels. The labels judge whether a product matches the query and not pickup convenience, stock, or free returns, so the audit can warn you about relevance tradeoffs but cannot tell you where to stop. Choose weights on development queries and evaluate on held-out queries before making a broader quality claim.

Next, reduce the prefetch limit and compare the results with a run that considers every eligible product. A formula can rescore only prefetched points, so an offer outside that candidate set cannot enter the final results, even if its combined score would be high.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="candidate-budget" >}}

Prefetching only the three best semantic matches misses all three products that lead the wider combined ranking, namely the Dells, McDonough, and Sunnyvale writing desks, because none of them is among the three closest by similarity. For a larger catalog, compare candidate limits on representative queries, because a larger prefetch gives the formula more candidates and more work. This exhaustive comparison is a small diagnostic, not a latency or full-catalog relevance benchmark.

To keep experimenting, move the shopper's origin in the notebook and predict which offers benefit, or make free returns mandatory in the filter and compare the result with the soft preference. Requirements decide the candidate set, and preferences order what remains.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="catalog"
    eyebrow="Scale up"
    title="Scale the Same Search to 80,000 Amazon Products"
    intro="The WANDS pool has 1,123 products, so exact search hides how a geo filter behaves inside an approximate index. The [bucket of Amazon Reviews 2023 product embeddings](https://huggingface.co/buckets/itsclelia/amazon-reviews-2023-embeddings), built from the Clothing, Shoes, and Jewelry category of the McAuley Lab dataset, provides about 5.78 million pre-embedded products. The notebook downloads a single 152 MB slice with about 80,000 of them and verifies its checksum."
    align="split"
    compact=true
>}}

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Real" title="Product Fields" >}}

Title, brand, category, price, average rating, a stock count, and a normalized popularity score called `pop_norm`. We use the stock count for the hard stock requirement and `pop_norm` for a score bonus.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Simulated" title="Pickup Locations" >}}

The catalog has no locations, so the notebook assigns simulated coordinates around the Warsaw hubs used for WANDS, with deterministic jitter. As with WANDS, they do not describe real stores.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="From WANDS" title="Relevance Judgments Come From WANDS" >}}

The bucket's 2,000 held-out queries are product titles, so this section measures filtering and boosting behavior and leaves relevance judgments to the WANDS labels.

{{< im kind="end-cell" >}}

{{< im kind="strip" >}}

**The dense vectors come from `sentence-transformers/all-MiniLM-L6-v2`,** as the bucket's README documents. The notebook also re-embeds a few rows as `"{title}. {category}"` and asserts that they match the stored vectors, so you can embed free-text shopper queries the same way. Do not assume that another 384-dimension model, such as the BGE model used for WANDS, is compatible.

{{< im kind="end-strip" >}}

{{< im kind="end-cells" >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="index"
    eyebrow="Step 4"
    title="Index and Filter a Larger Catalog"
    intro="Location and meaning are unrelated spaces, so Qdrant applies the geo filter during the HNSW search. Indexing the filter fields first keeps a restrictive radius from cutting the graph into disconnected pieces."
    compact=true
>}}

Qdrant adds extra graph links for every indexed payload field while it builds the vector index, which works only if the payload indexes exist before ingestion, so create the `geo` index on `pickup_location` and the Boolean index on `in_stock` right after you create the collection, then upload.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="amazon-index" >}}

The upload sends the stored vectors directly, and the final loop waits until the collection status is green. For tuning, `payload_m` controls how many extra links the index adds per payload field, and `full_scan_threshold` sets where the query planner switches from graph search to an exact check of the matching points. Refer to [Vector Index](/documentation/manage-data/indexing/#vector-index) for both.

Then run the same eligibility filter as in Step 1 against this larger collection, where the same radius can match very different numbers of products. In our run, 4,665 in-stock products fell within 2 kilometers of central Warsaw, 61,519 within 15 kilometers, and 71,904 within 60 kilometers, while a 15-kilometer circle around Krakow held none because no simulated offers are there. Qdrant's query planner estimates the match count from the payload index to choose a strategy, and you write the same filter either way.

The notebook also runs the filtered query once with the default HNSW search and once with `exact=True` under the identical filter. In our run, the top 10 overlapped in all 10 positions for the query "waterproof hiking jacket for men". This is one query on one slice, not a recall benchmark. If a delivery zone is not a circle, replace `geo_radius` with a `geo_polygon` or `geo_bounding_box` condition on the same indexed field.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="popularity"
    eyebrow="Step 5"
    title="Boost With Real Popularity and Proximity"
    intro="Apply the two-stage pattern from Step 2. The prefetch retrieves eligible candidates through the geo-indexed graph, and the formula adds a bonus from the real `pop_norm` field and the Gaussian proximity decay."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="amazon-boost" >}}

The notebook reconstructs each bonus in Python and asserts that the sum matches Qdrant's score, and it lists the popularity weight, the proximity weight, and the prefetch limit. The top result is a Mountain Hardwear men's waterproof rain jacket whose similarity of 0.78 gains a popularity bonus of 0.035 and a much smaller proximity bonus, and the same bonuses lift three products that ranked fifth, ninth, and seventh by similarity alone into the top five, because the similarity differences among the leading results are small.

These weights are starting points for this query and slice, and different embedding models produce cosine scores with different spreads, so calibrate them for each model instead of copying the WANDS weights. Some products share a title across distinct product IDs, so deduplicate before showing results to shoppers. This slice has no human judgments, so the scores cannot tell you whether the reordering serves shoppers better and this step demonstrates the mechanism only. What you can check against ground truth is the retrieval itself, because an exact search under the same filter, as in Step 4, shows how closely the approximate index follows the true nearest neighbors.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="hyperbolic"
    eyebrow="Aside"
    title="Use the Category Path as a Filter or a Boost"
    intro="Product catalogs are hierarchies, and every WANDS product sits at the end of a path such as Furniture / Office Furniture / Desks. Drag the disk to walk through that tree, and use its category path as a payload field."
    compact=true
>}}

A tree multiplies at every level, so the deepest levels hold most of the nodes. In a flat plane the room around a point grows only with the square of the distance, so those levels get squeezed together. In hyperbolic space the room grows exponentially toward the edge, which matches how a tree grows. The Poincaré disk shows all of it in a finite picture: the rim is infinitely far away, and every step toward it makes things look smaller.

{{< island
    path="content/documentation/headless/ecommerce-search/hyperbolic-tree"
    width="100%" ratio="1110 / 582"
>}}
![The WANDS category tree drawn on a Poincaré disk, with the categories that hold the writing desk products highlighted in teal.](/articles_data/ecommerce-search/hyperbolic-tree.png)
{{< /island >}}

This is a layout of the real category tree, not a learned embedding. Research on [Poincaré embeddings](https://arxiv.org/abs/1705.08039) by Nickel and Kiela reported that hierarchies such as WordNet fit in far fewer dimensions in hyperbolic space than in Euclidean space. For an interactive walk through the geometry itself, see [Walk in Hyperbolic Space](https://walk-in-hyperbolic.space/).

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
