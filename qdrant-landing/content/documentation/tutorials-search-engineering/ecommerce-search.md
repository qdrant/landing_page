---
title: E-Commerce Search With Geo Filters and Score Boosting
nav_title: "E-Commerce Search"
short_description: Search Wayfair products, filter nearby pickup offers, and balance relevance, free returns, and distance with Qdrant formula queries.
description: Build e-commerce search with the WANDS and Amazon ESCI datasets, a geo payload index for pickup radius filtering, and explainable score boosting in Qdrant.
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
  - Amazon ESCI
  - geo payload index
cta: "Try pickup-aware product search on a free Cloud cluster."
immersive_nav:
  - label: Live demo
    href: "#demo"
  - label: The idea
    href: "#idea"
  - label: Explore
    href: "#explore"
  - label: Data
    href: "#data"
  - label: Filter
    href: "#search"
  - label: Boost
    href: "#boost"
  - label: Check
    href: "#check"
  - label: Scale up
    href: "#esci"
---

{{< im kind="hero"
    eyebrow="Tutorial · E-commerce search"
    lead="A shopper wants a writing desk they can pick up nearby. Enforce stock and pickup radius with a geo-indexed filter, then balance relevance, free returns, and distance with explainable score boosting, on real Wayfair WANDS and Amazon ESCI products."
    primary="Try the demo|#demo"
    secondary="Open the notebook|https://colab.research.google.com/github/qdrant/examples/blob/f4593907bc8a39c3c6b3d31db4556b71b1969b6f/ecommerce-search/ecommerce-search.ipynb"
    note="About 60 minutes · Intermediate · Python, FastEmbed, Qdrant. Work through [Semantic Search 101](/documentation/tutorials-basics/search-beginners/) first if embeddings are new to you."
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/hero-map"
    width="100%" ratio="580 / 930"
>}}
![A schematic map of Amsterdam with a shopper pin, a 15 kilometer pickup radius, and simulated pickup offers sized by score. Three steps show a plain similarity search, the geo filter that keeps only nearby in-stock offers, and the score boost that moves nearer offers up the top five.](/articles_data/ecommerce-search/hero-map.png)
{{< /island >}}

{{< im kind="end-hero" >}}

{{< im kind="section"
    id="demo"
    eyebrow="Live demo"
    title="Two Kinds of “Near” in One Query"
    intro="Every product has a place on the map and a place in meaning, and the two are unrelated. Drag the circle, change the radius, or toggle the stock requirement. The same 1,123 real WANDS products for “writing desk” stay in both views, so you can see what a hard requirement removes and what ranking still has to decide."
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
    title="Requirements Filter. Preferences Boost."
    intro="A shopper can pick up a product only if it is in stock and close enough. Among the products that qualify, free returns and a shorter trip make a good match better. Qdrant expresses the two with different tools."
    align="split"
    compact=true
>}}

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Filter" title="A Requirement Removes Offers" >}}

Stock and a pickup radius are conditions in a filter. An offer that fails them disappears, however well its product matches. A score bonus cannot bring it back.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Formula" title="A Preference Adds to the Score" >}}

Free returns and a closer pickup point add a bonus to the vector similarity. The offer stays eligible and only moves up the ranking. Each bonus is capped by a weight you choose.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Prefetch" title="Candidates Come First" >}}

A formula can only rescore the candidates the prefetch retrieved. A good offer outside the candidate set cannot enter the final results, so the prefetch limit matters.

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
    intro="A filter or a boost only makes sense once you know how big the data is, how it is spread, and what it cannot tell you. Start with the two datasets this tutorial uses, then come back to the map."
    glow=true
>}}

**Wayfair WANDS** has human relevance judgments, so we can check a ranking against them. Drill into the category tree below. The teal marks show where the 1,123 products judged for “writing desk” live, and the label bars show how unusual that query is.

{{< island
    path="content/documentation/headless/ecommerce-search/wands-shape"
    width="100%" ratio="1110 / 828"
>}}
![The Wayfair WANDS dataset in numbers: 42,994 products, 480 queries, 233,448 judgments, a category drill-down, the Exact, Partial, and Irrelevant label balance, and how much of each field is missing.](/articles_data/ecommerce-search/wands-shape.png)
{{< /island >}}

Three constraints follow from these numbers. Judgments exist only for products that a query retrieved, so the tutorial scores one judged pool and not the whole catalog. A fifth of the products have no average rating, so a rating is not a safe boost signal here. About one product in seven has no description, which is why the embedding always includes the product name.

**Amazon ESCI** is the second dataset. The tutorial uses one 152 MB slice of the [esci-products-embeddings bucket](https://huggingface.co/buckets/itsclelia/esci-products-embeddings): real fashion products with titles, brands, prices, ratings, stock flags, popularity, product photos, and precomputed vectors, but no relevance judgments. Hover a dot to see the product, then switch the tabs to see how price, rating, and popularity are spread.

{{< island
    path="content/documentation/headless/ecommerce-search/esci-shape"
    width="100%" ratio="1110 / 1005"
>}}
![The Amazon ESCI slice in numbers: 80,243 products, a scatter of 1,000 sampled products colored by category group, a price histogram on a log axis, and four constraints of the slice.](/articles_data/ecommerce-search/esci-shape.png)
{{< /island >}}

The distributions decide how you build a boost later. Price and popularity are skewed, so a raw value would let a few products dominate, and the boost has to be normalized and capped. Ratings cluster near the top, so they separate little. Without judgments, the ESCI part of the tutorial can show how filters and boosts move a ranking, but it cannot tell you whether the new order is better.

{{< im kind="end-section" note="WANDS counts are computed from the public product, query, and label files. ESCI figures describe slice-000 of the bucket. The scatter is a two-component projection of 384-dimensional vectors that keeps about 13% of the variance. Photos load from Amazon's image CDN when you hover." >}}

{{< im kind="section"
    id="hyperbolic"
    eyebrow="Beyond flat space"
    title="A Category Tree Wants Hyperbolic Room"
    intro="Product catalogs are hierarchies. WANDS has 55 top-level categories and 860 product classes, and every product sits at the end of a path such as Furniture / Office Furniture / Desks. Drag the disk to walk through that tree."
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

**What it means for this tutorial.** Qdrant collections use the `Dot`, `Cosine`, `Euclid`, or `Manhattan` distance, so the tutorial does not use hyperbolic vectors. You can still use the hierarchy today. Store the category path as a keyword array in the payload, then filter on a category or add a term for it to a formula. If you want hyperbolic embeddings, one option is to retrieve candidates with a standard metric and rerank them on the client with the hyperbolic distance. We have not tested that here, so measure it on your own queries before relying on it.

{{< im kind="end-section" note="Layout and counts come from the WANDS category hierarchy, keeping categories with at least 60 products and four levels. Positions are computed, not learned." >}}

{{< im kind="section"
    id="data"
    eyebrow="Data"
    title="Real Products and Simulated Pickup Offers"
    intro="[WANDS](https://github.com/wayfair/WANDS) contains 42,994 products, 480 search queries, and 233,448 human relevance judgments, released under the MIT license. The labels distinguish Exact, Partial, and Irrelevant query-product matches."
    compact=true
>}}

The notebook downloads the tab-separated files from a pinned WANDS commit and selects the 1,123 unique products judged for query 418, "writing desk." This keeps CPU embedding time manageable and gives every returned product a known relevance label for that query. It is a deliberately restricted, judged candidate pool, not an evaluation of retrieval across the full catalog.

WANDS does not provide the pickup locations, stock, or return policies needed for this scenario. We add those fields deterministically as **simulated offer metadata**. They do not describe Wayfair's real stores, inventory, or policies. Each product has one simulated offer; a production catalog with several offers per product needs its own offer model and product deduplication.

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Real" title="Name, Description, ID" >}}

WANDS product text supplies the embedding. Some descriptions are empty, so the embedding always includes the product name.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Real" title="Relevance Label" >}}

A human judgment for the selected query. Used only to inspect results, never as a scoring input.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Simulated" title="Pickup Location" >}}

Coordinates for geographic filtering and scoring. A few offers deliberately have none.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Simulated" title="In Stock" >}}

A Boolean flag used as a hard eligibility requirement.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Simulated" title="Free Returns" >}}

A Boolean policy flag used as an optional score bonus.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Setup" title="Payload Indexes First" >}}

The notebook creates payload indexes for the geographic and Boolean fields before ingestion.

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

Semantic similarity does not establish stock or pickup availability. Keep those requirements in structured [payload](/documentation/manage-data/payload/) fields. Exact vector search over this small slice removes approximate retrieval as a source of variation; it does not demonstrate production indexing performance. The ESCI section later in this tutorial uses a larger catalog and the default approximate search.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="start"
    eyebrow="Setup"
    title="Start the Notebook"
    intro="Open the [companion notebook](https://colab.research.google.com/github/qdrant/examples/blob/f4593907bc8a39c3c6b3d31db4556b71b1969b6f/ecommerce-search/ecommerce-search.ipynb) in a CPU runtime and run its setup cells in order. The code sections on this page follow the same sequence."
    compact=true
    sub=true
>}}

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/qdrant/examples/blob/f4593907bc8a39c3c6b3d31db4556b71b1969b6f/ecommerce-search/ecommerce-search.ipynb)

The notebook downloads the data, starts a real Qdrant server, generates embeddings, and displays the query results. It uses Qdrant 1.20.2, `qdrant-client` 1.20.0, FastEmbed 0.8.0, and a pinned revision of BGE small English v1.5. It verifies the server download's checksum and uses a dedicated temporary collection. You do not need a Qdrant account, API key, GPU, or Docker. Colab itself requires Google sign-in.

Allow time for the first data, model, and server downloads. Steps 1 to 3 use WANDS and are the core of the lesson. Steps 4 and 5 use ESCI, add a 152 MB data download and a second small embedding model, and can be skipped on a first pass. The lesson duration is an estimate. When you finish, set `CLEAN_UP=True` in the cleanup cell to stop the server and remove its temporary files.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="search"
    eyebrow="Step 1"
    title="Search, Then Require Stock and Nearby Pickup"
    intro="Use the same embedding model for the product text and the query, and rank by similarity alone. Then require that an offer is in stock and within 15 kilometers of the shopper."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="baseline" >}}

Read the product names alongside their WANDS labels. Boosting cannot recover a suitable product that candidate retrieval misses. A cosine score is a similarity measure, not a confidence percentage, and the gaps between scores determine how much a bonus can reorder the list.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="filter" >}}

An out-of-stock or distant offer now disappears however well its product matches, and no score bonus can bring it back. Apply the same filter in every formula query's prefetch, so candidate retrieval spends its budget on eligible offers. The geographic condition also excludes offers without coordinates, so a missing location cannot silently earn the maximum proximity bonus.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="boost"
    eyebrow="Step 2"
    title="Boost With Free Returns and Proximity"
    intro="Add a free-returns bonus and a proximity decay to the similarity score in one formula query. Then move the weights to see how each part changes the order."
    compact=true
>}}

A formula query has two stages. The `prefetch` retrieves candidates using the search vector and the eligibility filter. The formula then calculates a new score for each candidate, and Qdrant returns the highest. The formula's `$score` is the prefetch score, and keeping it in the sum preserves the relevance signal.

A payload condition such as `free_returns` evaluates to one when it matches and zero otherwise, so multiplying it by a weight sets the maximum bonus. An offer without free returns stays eligible and receives no bonus. For proximity, `GeoDistance` measures meters, and a Gaussian decay converts that distance to a value between zero and one. The `scale` is the distance where the decay reaches `midpoint`; it is not another cutoff. At a scale of 5,000 meters and a midpoint of 0.5, an offer five kilometers away receives half the bonus. This is geographic distance, not driving distance or a delivery promise. The free-returns flag is simulated metadata, independent of the human relevance labels.

The radius filter and the decay answer different questions. The filter decides whether an offer is eligible at all, so it behaves like a cliff: an offer at 14.9 kilometers keeps its full score and one at 15.1 kilometers disappears. The decay never removes anything. It slopes, so each extra kilometer costs a little. Switch between the two below and watch the same 933 in-stock desks. They stack in columns because the simulated pickup locations are a handful of fixed points.

{{< island
    path="content/documentation/headless/ecommerce-search/filter-vs-boost"
    width="100%" ratio="1110 / 774"
>}}
![A scatter of in-stock writing desks by pickup distance and similarity. A red radius line cuts off every product beyond it, and the best dropped product is circled. A second view shows the decay lowering the score of farther products instead of removing them.](/articles_data/ecommerce-search/filter-vs-boost.png)
{{< /island >}}

Keep the radius as the requirement and use the decay for the preference. If the radius is the only geographic tool, the shopper's choice is between a long list with no sense of distance and a short list that hides good products just past the line.

Combine the three signals in one formula query:

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="combined" >}}

The notebook displays similarity, distance, each contribution, and the final score for every result, and checks that its own reconstruction of the contributions agrees with Qdrant's score within numerical tolerance.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="explanation" >}}

{{< island
    path="content/documentation/headless/ecommerce-search/score-lab"
    width="100%" ratio="1110 / 756"
>}}
![Eight ranked writing desks with stacked score bars for similarity, free-returns bonus, and proximity bonus, next to the Gaussian proximity decay curve and an NDCG@5 readout.](/articles_data/ecommerce-search/score-lab.png)
{{< /island >}}

These results come from the notebook run on November 25, 2026, with a free-returns weight of 0.08, a proximity weight of 0.15, a scale of 5,000 meters, and a midpoint of 0.5. The prefetch limit is 1,123, and 812 products meet the eligibility filter. Product 2075 led the eligible semantic ranking with a similarity of 0.9497, but its simulated offer has no free returns and is 6.52 kilometers away. Dells (18777) has a similarity of 0.8799, a returns bonus of 0.0800, and a proximity bonus of 0.1370, for a final score of 1.0969, so it moves into first place. All five combined results have an Exact WANDS label for "writing desk." A rank change shows that the preference affected the ordering. It does not, by itself, show better product relevance.

Next, tune the weights. They decide how much a preference can overrule similarity. The map below evaluates every pair of weights on this one query. Each cell is a pair, and its color shows one measure of the top five: the similarity given up, the median pickup distance, the number of free-returns offers, or how many products are new compared with the similarity-only top five. Click or drag to pick a pair, or use the arrow keys, and the rank-flow chart shows where every product moves.


{{< island
    path="content/documentation/headless/ecommerce-search/boost-tuner"
    width="100%" ratio="1110 / 741"
>}}
![A heat map of free-returns weight against proximity weight colored by the similarity given up in the top five for the writing desk query, next to a rank-flow chart that connects each product's similarity-only rank to its rank after boosting.](/articles_data/ecommerce-search/boost-tuner.png)
{{< /island >}}

On this query, NDCG@5 is 1.00 for every pair of weights, because 445 of the 812 eligible products are Exact matches and any five of them score perfectly. The labels cannot tell you where to stop, but the similarity given up can. The similarity-only top five has a mean similarity of 0.896, a median pickup distance of 9.4 kilometers, and two offers with free returns. With the tutorial weights, the median pickup distance drops to 0.6 kilometers and all five offers have free returns, at a cost of 0.056 in mean similarity.

Past that point, a larger proximity weight buys nothing more on those two measures. With the tutorial returns weight of 0.08 and a proximity weight from 0.15 upward, the top five keep the same distance and returns while the similarity given up grows from 0.056 to 0.093, and beyond a weight of about 2 the top five stop changing at all. Look for the corner of the map where the preference is already satisfied and the cost has not yet started to climb, then confirm it on more queries before you trust it.


The example weights are starting points for this query and score distribution. A bonus that is large relative to the similarity differences can reverse many relevance decisions. Recalibrate the weights when changing the embedding model or introducing a different score scale, such as hybrid fusion.

{{< im kind="end-section" note="The lab recomputes the formula in your browser from the notebook's real similarities and simulated offers. With the tutorial weights it reproduces the table above." >}}

{{< im kind="section"
    id="check"
    eyebrow="Step 3"
    title="Check Relevance and Candidate Coverage"
    intro="A small audit uses the WANDS labels for query 418. The same eligible judged pool supplies the reference ordering, so changing the formula does not change the evaluation universe."
    compact=true
>}}

First, stress the formula. Increase the proximity weight while the query, filter, and candidates stay fixed, and inspect the promoted product's description and label. The lab above has a stress-test preset for this, and setting both bonuses to zero recovers the similarity order. The notebook runs the same experiment in code.

The audit uses NDCG@5, which rewards placing more relevant products earlier in the first five results. Exact maps to grade 2, Partial to 1, and Irrelevant to 0, normalized against the ideal ordering within the eligible pool. In this run, the similarity-only, combined, and stress-test policies all score 1.0 because every top-five result is Exact. A proximity weight of 5 moves product 24264 into first place without a measured relevance loss under these labels. The labels judge whether a product matches the query, not pickup convenience, stock, or free returns, so treat the audit as a way to detect relevance tradeoffs. Choose weights on development queries and evaluate on held-out queries before making a broader quality claim.

Next, reduce the prefetch limit and compare the results with a run that considers every eligible product. A formula can only rescore prefetched points, so an offer outside that candidate set cannot enter the final results, even if its combined score would be high.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="candidate-budget" >}}

Prefetching only three semantic matches misses all three products that lead the wider combined ranking: 18777, 24264, and 12456. For a larger catalog, compare candidate limits on representative queries, because a larger prefetch gives the formula more candidates and more work. This exhaustive comparison is a small diagnostic, not a latency or full-catalog relevance benchmark.

To keep experimenting, move the shopper's origin in the notebook and predict which offers benefit, or make free returns mandatory in the filter and compare the result with the soft preference. Requirements decide the candidate set, and preferences order what remains.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="esci"
    eyebrow="Scale up"
    title="Amazon ESCI: A Bigger Catalog, Approximate Search"
    intro="The WANDS pool has 1,123 products, so exact search hides how a geo filter behaves inside an approximate index. The [Amazon ESCI products embeddings bucket](https://huggingface.co/buckets/itsclelia/esci-products-embeddings) provides about 5.78 million pre-embedded products. The notebook downloads a single 152 MB slice with about 80,000 of them and verifies its checksum."
    align="split"
    compact=true
>}}

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Real" title="Product Fields" >}}

Title, brand, category, price, average rating, a stock count, and a normalized popularity score called `pop_norm`. We use the stock count for the hard stock requirement and `pop_norm` for a score bonus.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Simulated" title="Pickup Locations" >}}

ESCI has no locations, so the notebook assigns simulated coordinates around the same Warsaw hubs as before, with deterministic jitter. As with WANDS, they do not describe real stores.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Not included" title="Relevance Judgments" >}}

The bucket's 2,000 held-out "queries" are product titles. This section measures filtering and boosting behavior, not relevance. Use the WANDS labels for that.

{{< im kind="end-cell" >}}

{{< im kind="strip" >}}

**The bucket does not name its dense encoder.** We checked empirically that `sentence-transformers/all-MiniLM-L6-v2`, applied to `"{title}. {category}"`, reproduces the stored 384-dimensional vectors with cosine similarity of 1.0000 on the rows we compared. That lets you embed free-text shopper queries. This is our inference, not a statement in the bucket's documentation, so the notebook asserts the match and fails loudly if the bucket changes. Do not assume that another 384-dimension model, such as the BGE model used for WANDS, is compatible.

{{< im kind="end-strip" >}}

{{< im kind="end-cells" >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="index"
    eyebrow="Step 4"
    title="Index and Filter a Larger Catalog"
    intro="A geo filter is not just a filter applied after vector search. Location and meaning are unrelated spaces, so searching first and filtering afterward discards most results, and a restrictive filter can cut the HNSW graph into disconnected pieces."
    compact=true
>}}

Qdrant counters this by adding extra graph links for every indexed payload field while it builds the vector index. That only works if the payload indexes exist before ingestion, so create the `geo` index on `pickup_location` and the Boolean index on `in_stock` right after you create the collection, then upload.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="esci-index" >}}

The upload sends the stored ESCI vectors directly, and the final loop waits until the collection status is green. For tuning, `payload_m` controls how many extra links the index adds per payload field, and `full_scan_threshold` sets where the query planner switches from graph search to an exact check of the matching points. Refer to [Vector Index](/documentation/manage-data/indexing/#vector-index) for both.

Now run the same eligibility filter as before, requiring stock and a 15 kilometer radius, with a free-text query.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="esci-filter" >}}

The same radius can match very different numbers of products. In our run, the in-stock products inside a circle around central Warsaw numbered 4,665 at 2 kilometers, 61,519 at 15 kilometers, and 71,904 at 60 kilometers, while a 15 kilometer circle around Krakow held none because no simulated offers are there. Qdrant's query planner estimates the match count from the payload index to choose a strategy, and you write the same filter either way.

The notebook also runs the filtered query once with the default HNSW search and once with `exact=True` under the identical filter. In our run, the top 10 overlapped in all 10 positions for the query "waterproof hiking jacket for men". This is one query on one slice, not a recall benchmark. If a delivery zone is not a circle, replace `geo_radius` with a `geo_polygon` or `geo_bounding_box` condition on the same indexed field.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="popularity"
    eyebrow="Step 5"
    title="Boost With Real Popularity and Proximity"
    intro="Apply the two-stage pattern from Step 2. The prefetch retrieves eligible candidates through the geo-indexed graph, and the formula adds a bonus from the real `pop_norm` field and the Gaussian proximity decay."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="esci-boost" >}}

The notebook reconstructs each bonus in Python and asserts that the sum matches Qdrant's score. The popularity weight is 0.10, the proximity weight is 0.05, and the prefetch limit is 500. The top result is "Mountain Hardwear Mens Finder Waterproof Rain..." with a similarity of 0.7822, a popularity bonus of 0.0352, a proximity bonus of 0.0066, and a final score of 0.8240. The bonuses also promote items that started at similarity ranks 5, 9, and 7 into the top five, because the similarity differences among the leading results are small.

These weights are starting points for this query and slice. Different embedding models produce cosine scores with different spreads, so do not copy the WANDS weights, and calibrate them for each model. Some ESCI products share a title across distinct product IDs, so deduplicate before showing results to shoppers. Without human judgments, you cannot tell from the scores whether the reordering improves relevance, so treat it as a demonstration of mechanism.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="next"
    eyebrow="Next steps"
    title="Take It to a Real Catalog"
    intro="The bucket also holds neural sparse, CLIP, and ColBERT representations, joined by `asin`. Inspect the README and each folder's `meta.json` before combining them, and account for missing vectors."
    compact=true
    sub=true
>}}

For either dataset, obtain maintained operational metadata separately. A relevant product description does not establish local availability. Index offer-level coordinates and stock, deduplicate products when several stores carry them, and keep hard requirements in filters. Evaluate candidate recall, ranking metrics, and latency over representative held-out queries, and recalibrate weights after changing the embedding model, distance metric, or retrieval strategy.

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
