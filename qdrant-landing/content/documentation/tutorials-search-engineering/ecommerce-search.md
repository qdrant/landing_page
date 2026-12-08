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
    href: "#filter"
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
    note="About 65 minutes · Intermediate · Python, FastEmbed, Qdrant. Work through [Semantic Search 101](/documentation/tutorials-basics/search-beginners/) first if embeddings are new to you."
>}}

{{< im kind="card" title="Filter, then boost" meaning="“writing desk”" location="15 km around central Warsaw" >}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="combined" >}}

{{< im kind="end-card" >}}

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

Allow time for the first data, model, and server downloads. The ESCI section later adds a 152 MB data download and a second small embedding model. The lesson duration is an estimate. When you finish, set `CLEAN_UP=True` in the cleanup cell to stop the server and remove its temporary files.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="search"
    eyebrow="Step 1"
    title="Retrieve Products by the Shopper's Query"
    intro="Use the same embedding model for the product text and the search query. The initial search orders products only by vector similarity."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="baseline" >}}

Read the product names and descriptions alongside their WANDS labels. Does the baseline retrieve the type of product the shopper requested? Boosting cannot recover a suitable product that candidate retrieval misses.

A cosine score is a similarity measure, not a confidence percentage. The differences between scores help determine how much an added bonus can change the ranking.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="filter"
    eyebrow="Step 2"
    title="Require Stock and Nearby Pickup"
    intro="For this exercise, an offer must be in stock and within 15 kilometers of the shopper. Put both requirements in a filter."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="filter" >}}

Compare this list with the unfiltered baseline. An out-of-stock or distant offer disappears regardless of how well its product matches. A score bonus cannot bring an excluded offer back.

Apply the same filter during every formula query's prefetch. This ensures that candidate retrieval spends its budget on eligible offers. The geographic condition also excludes offers without coordinates before distance scoring runs; missing coordinates should not silently become the shopper's location and earn the maximum bonus.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="returns"
    eyebrow="Step 3"
    title="Prefer Free Returns"
    intro="The shopper can buy a product without free returns, but would prefer that policy. Add a fixed bonus when `free_returns` is true."
    compact=true
>}}

A formula query has two stages. The `prefetch` retrieves candidates using the search vector and eligibility filter. The formula calculates a new score for each candidate, and Qdrant returns the highest-scoring results.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="returns" >}}

A payload condition inside a formula evaluates to one when it matches and zero otherwise. Multiplying it by a weight makes the maximum policy bonus explicit. An offer without free returns stays eligible and receives no policy bonus.

The formula's `$score` is the prefetch score. Keeping it in the sum preserves the product relevance signal. The free-returns flag is simulated business metadata, independent of the human relevance labels.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="proximity"
    eyebrow="Step 4"
    title="Prefer Shorter Pickup Distances"
    intro="The radius filter defines a hard boundary. Within it, a geographic decay function expresses a gradual preference for a closer pickup location."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="proximity" >}}

`GeoDistance` measures geographic distance in meters. Gaussian decay converts that distance to a value between zero and one. With a target of zero, the decay is highest at the shopper's location. The `scale` is the distance where it reaches `midpoint`; it is not another cutoff.

`GEO_WEIGHT` limits the proximity contribution. An offer at the origin receives the full bonus. At a scale of 5,000 meters and a midpoint of 0.5, an offer five kilometers away receives half that bonus. Farther offers receive progressively less. This is geographic distance, not driving distance, travel time, or a delivery promise.

The radius filter and the decay answer different questions. The filter decides whether an offer is eligible at all, so it behaves like a cliff: an offer at 14.9 kilometers keeps its full score and one at 15.1 kilometers disappears. The decay never removes anything. It slopes, so each extra kilometer costs a little. Switch between the two below and watch the same 933 in-stock desks. They stack in columns because the simulated pickup locations are a handful of fixed points.

{{< island
    path="content/documentation/headless/ecommerce-search/filter-vs-boost"
    width="100%" ratio="1110 / 774"
>}}
![A scatter of in-stock writing desks by pickup distance and similarity. A red radius line cuts off every product beyond it, and the best dropped product is circled. A second view shows the decay lowering the score of farther products instead of removing them.](/articles_data/ecommerce-search/filter-vs-boost.png)
{{< /island >}}

Keep the radius as the requirement and use the decay for the preference. If the radius is the only geographic tool, the shopper's choice is between a long list with no sense of distance and a short list that hides good products just past the line.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="boost"
    eyebrow="Step 5"
    title="Combine and Explain the Scores"
    intro="Combine product similarity, the free-returns bonus, and proximity in one formula query. Then move the weights below to see how each part of the score changes the order."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="combined" >}}

The notebook displays similarity, distance, the returns contribution, the proximity contribution, and the final score for each result. It independently reconstructs those contributions and checks that their sum agrees with Qdrant's score within numerical tolerance.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="explanation" >}}

{{< island
    path="content/documentation/headless/ecommerce-search/score-lab"
    width="100%" ratio="1110 / 756"
>}}
![Eight ranked writing desks with stacked score bars for similarity, free-returns bonus, and proximity bonus, next to the Gaussian proximity decay curve and an NDCG@5 readout.](/articles_data/ecommerce-search/score-lab.png)
{{< /island >}}

These results come from the notebook run on November 25, 2026. The free-returns weight is 0.08, the proximity weight is 0.15, and the distance scale is 5,000 meters with a midpoint of 0.5. The prefetch limit is 1,123; 812 products meet the eligibility filter. Product names are shortened, and each score component is independently rounded to four decimal places.

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Rank 1" title="Dells (18777)" pairs=true >}}

**Similarity** 0.8799

**Distance** 1.8063 km

**Returns bonus** 0.0800

**Proximity bonus** 0.1370

**Final score** 1.0969

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Rank 2" title="Mcdonough (24264)" pairs=true >}}

**Similarity** 0.8342

**Distance** 0.6456 km

**Returns bonus** 0.0800

**Proximity bonus** 0.1483

**Final score** 1.0624

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Rank 3" title="Sunnyvale (12456)" pairs=true >}}

**Similarity** 0.8337

**Distance** 0.6456 km

**Returns bonus** 0.0800

**Proximity bonus** 0.1483

**Final score** 1.0620

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Rank 4" title="Balido (32394)" pairs=true >}}

**Similarity** 0.8472

**Distance** 2.6704 km

**Returns bonus** 0.0800

**Proximity bonus** 0.1231

**Final score** 1.0502

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Rank 5" title="Genowefa (9000)" pairs=true >}}

**Similarity** 0.8079

**Distance** 0.6456 km

**Returns bonus** 0.0800

**Proximity bonus** 0.1483

**Final score** 1.0362

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="How to read" title="Score Components" pairs=true >}}

**Final score** is the similarity plus the returns bonus plus the proximity bonus.

**Rank** is the position after boosting. All five are Exact matches in the notebook run.

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

Product 2075 led the eligible semantic ranking with a similarity of 0.9497. Its simulated offer has no free returns and is 6.52 kilometers away. Dells has lower similarity, but its returns and proximity bonuses move it into first place. All five combined results have an Exact WANDS label for "writing desk."

Compare the original and final ranks alongside the product descriptions and labels. A rank change demonstrates that the preference affected ordering. It does not, by itself, demonstrate better product relevance.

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
    eyebrow="Check"
    title="Relevance and Candidate Coverage"
    intro="The notebook compares the eligible semantic ranking, the combined ranking, and an intentionally excessive proximity boost. Its small relevance audit uses the WANDS labels for the selected query. The same eligible judged pool supplies the reference ordering, so changing the formula does not change the evaluation universe."
    compact=true
>}}

First, increase the proximity weight while keeping the query, filter, and candidates fixed. Inspect the promoted product's description and label. A nearby weak match can win when proximity dominates. Set both bonuses to zero to recover similarity ordering over the same eligible pool; the order of tied scores is not significant. The lab above has a stress-test preset for this experiment.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="overweight" >}}

The diagnostic uses NDCG@5, which rewards placing more relevant products earlier in the first five results. We map Exact to grade 2, Partial to 1, and Irrelevant to 0, then normalize against the ideal ordering within the eligible pool. A value of 1 means the top five achieve that ideal score under this grading rule.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="relevance" >}}

In this run, all three policies have NDCG@5 of 1.0: every top-five result is labeled Exact. Increasing the proximity weight to 5 moves product 24264 into first place and makes the geographic bonus dominate the score, but it does not produce a measured relevance loss under these labels. The stress test exposes the weight's influence; it does not establish that the new ordering is worse for this shopper.

The labels describe whether the product matches the query. They do not judge pickup convenience, stock, or free returns. Treat the audit as a way to detect relevance tradeoffs, not as evidence that the simulated offer preferences improve shopping outcomes. Choose weights on separate development queries and evaluate on held-out queries before making a broader quality claim.

Next, reduce the prefetch limit and compare the results with a run that considers every eligible product in the slice. A formula can only rescore prefetched points. An offer outside that candidate set cannot enter the final results, even if its combined score would be high.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="candidate-budget" >}}

In the notebook run, prefetching only three semantic matches misses all three products that lead the wider combined ranking: 18777, 24264, and 12456. Expanding the candidate pool lets the formula consider those offers.

For a larger catalog, compare candidate limits on representative queries and judged results. Larger prefetches give the formula more candidates and more work. This exhaustive comparison is a small diagnostic example, not a production latency or full-catalog relevance benchmark.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="try"
    eyebrow="Practice"
    title="Try Another Shopping Decision"
    compact=true
    sub=true
>}}

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Move" title="Move the Shopper" >}}

Move the shopper's origin in the notebook exercise. Predict which offers will benefit, then inspect their score components. Moving the origin changes both the eligible set and the proximity contribution; it does not require new product embeddings.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Require" title="Make Free Returns Mandatory" >}}

Add the flag to the eligibility filter and remove its bonus. Compare which offers remain with the earlier soft preference. Requirements determine the candidate set; preferences determine how eligible matches are ordered.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Query" title="Try Another WANDS Query" >}}

Use query ID 34, 124, or 425 and rerun the data-selection and embedding cells. This reloads the corresponding judged products and labels. Changing only the query text would leave you evaluating against judgments for a different request. The comparison tables expect at least five eligible products.

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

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
    eyebrow="Step 6"
    title="Create the Geo Index Before You Upload"
    intro="A geo filter is not just a filter applied after vector search. Location and meaning are unrelated spaces, so searching first and filtering afterward discards most results. HNSW also walks a graph, and a restrictive filter can cut that graph into disconnected pieces."
    compact=true
>}}

Qdrant counters this by adding extra graph links for every indexed payload field while it builds the vector index. That only works if the payload indexes exist before ingestion. Create the `geo` index on `pickup_location` and the Boolean index on `in_stock` right after you create the collection, then upload.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="esci-index" >}}

The upload sends the stored ESCI vectors directly, so no embedding step is needed. The final loop waits until the collection status is green, which means indexing has finished. For tuning, `payload_m` controls how many extra links the index adds per payload field, and `full_scan_threshold` sets where the query planner switches from graph search to an exact check of the matching points. Refer to [Vector Index](/documentation/manage-data/indexing/#vector-index) for both.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="radius"
    eyebrow="Step 7"
    title="Filter a Larger Catalog by Pickup Radius"
    intro="Run the same eligibility filter as before, requiring stock and a 15 kilometer radius, with a free-text query. The same radius can match very different numbers of products, so the notebook first counts the eligible products for several circles."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="esci-filter" >}}

In our run, the in-stock products inside each circle were:

{{< im kind="cells" cols=2 >}}

{{< im kind="cell" tag="Warsaw center" title="2 km: 4,665" >}}

Eligible in-stock products.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Warsaw center" title="15 km: 61,519" >}}

The tutorial's radius.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Warsaw center" title="60 km: 71,904" >}}

Nearly the whole slice.

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Krakow" title="15 km: 0" >}}

No simulated offers there.

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

One filter shape can match a handful of products or most of the collection, and Qdrant's query planner estimates the match count from the payload index to choose a strategy. You write the same filter either way. A circle with no simulated offers returns nothing, whatever the query.

The notebook then runs the filtered query twice, once with the default HNSW search and once with `exact=True` under the identical filter. In our run, the top 10 overlapped in all 10 positions, so the filtered approximate search matched the exhaustive result for the query "waterproof hiking jacket for men". This is one query on one slice, not a recall benchmark.

If a delivery zone is not a circle, replace the `geo_radius` condition with a `geo_polygon` or `geo_bounding_box` condition on the same indexed field.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="popularity"
    eyebrow="Step 8"
    title="Boost With Real Popularity and Proximity"
    intro="Apply the two-stage pattern from the WANDS section. The prefetch retrieves eligible candidates through the geo-indexed graph. The formula adds a bonus from the real `pop_norm` field, using the payload key directly as a variable, and the Gaussian proximity bonus."
    compact=true
>}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="esci-boost" >}}

The notebook reconstructs each bonus in Python and asserts that the sum matches Qdrant's score. The popularity weight is 0.10, the proximity weight is 0.05, and the prefetch limit is 500. Here is the run on the same query, with titles shortened:

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Rank 1" title="Mountain Hardwear Mens Finder Waterproof Rain..." pairs=true >}}

**Similarity** 0.7822

**Popularity bonus** 0.0352

**Proximity bonus** 0.0066

**Final score** 0.8240

**Rank before** 1

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Rank 2" title="RAINS Long Jacket - Waterproof Jacket for Men..." pairs=true >}}

**Similarity** 0.7665

**Popularity bonus** 0.0186

**Proximity bonus** 0.0295

**Final score** 0.8146

**Rank before** 2

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Rank 3" title="Amazon Essentials Men's Waterproof Rain Jacket" pairs=true >}}

**Similarity** 0.7386

**Popularity bonus** 0.0474

**Proximity bonus** 0.0282

**Final score** 0.8142

**Rank before** 5

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Rank 4" title="COOFANDY Men's Waterproof Rain Jacket with Hoo..." pairs=true >}}

**Similarity** 0.7220

**Popularity bonus** 0.0479

**Proximity bonus** 0.0432

**Final score** 0.8131

**Rank before** 9

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Rank 5" title="Quicksilk Men's Mountain Waterproof Fleece Ski..." pairs=true >}}

**Similarity** 0.7270

**Popularity bonus** 0.0377

**Proximity bonus** 0.0405

**Final score** 0.8052

**Rank before** 7

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="How to read" title="Score Components" pairs=true >}}

**Final score** is the similarity plus the popularity bonus plus the proximity bonus.

**Rank before** is the position by similarity alone among the 500 eligible candidates.

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

The bonuses promote items that started at similarity ranks 5, 9, and 7 into the top five, because the similarity differences among the leading results are small. These weights are starting points for this query and slice. Different embedding models produce cosine scores with different spreads, so do not copy the WANDS weights, and calibrate them for each model. Some ESCI products share a title across distinct product IDs, so you may see near-identical rows. Deduplicate before showing results to shoppers.

Without human judgments, you cannot tell from this table whether the reordering improves relevance. Treat it as a demonstration of mechanism, as in the WANDS audit.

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
