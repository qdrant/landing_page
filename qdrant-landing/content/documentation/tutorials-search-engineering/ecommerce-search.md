---
title: Rank Nearby, In-Stock Products With Geo Filters and Score Boosting
nav_title: "Filters & Score Boosting"
short_description: Filter products by shopper requirements, boost preferred offers, and measure how reranking changes the top results.
description: Build e-commerce search in Python with Qdrant filters and score boosting. Learn when to filter, how much to boost, and how many candidates to rerank.
partition: learn
tutorial_style: interactive
weight: 17
author: Ewa Szyszka
author_link: https://github.com/ESzyszka
aliases:
  - /documentation/tutorials-search-engineering/film-location-search/
stack:
  - Python
  - FastEmbed
keywords:
  - e-commerce search
  - score boosting
  - formula queries
  - geographic filtering
  - WANDS
  - geo payload index
cta: "Try product search with filters and score boosting on a free Cloud cluster."
---

{{< im kind="hero"
    eyebrow="E-commerce search tutorial"
    lead="A perfect match can still be a lost sale. With Qdrant, you can promote products that matter to your business without burying what shoppers came for."
>}}

{{< im kind="frame" >}}

### Red roses for pickup today

{{< island path="content/documentation/headless/ecommerce-search/hero-map" ratio="480 / 435" >}}

A shopper needs red roses today. Filter out shops beyond 15 km, then give nearby florists a proximity bonus. In this simulated example, Wild Bloom is 3.4 km away and scores 0.920 + 0.109 = 1.029. Ruby Stem has a better match at 0.960, but at 6.1 km it earns only 0.054 extra and finishes second.

{{< /island >}}

{{< im kind="end-frame" >}}

{{< im kind="end-hero" >}}

{{< im kind="section"
    id="goals"
    eyebrow="Overview"
    title="What You Will Build"
    intro="You'll build an e-commerce search query that combines semantic relevance, inventory availability, and shopper preferences. You'll learn how to enforce requirements, adjust rankings with business rules, and measure whether those changes preserve search quality."
    compact=true
>}}

**How much influence should a business rule have over search results?** A shorter delivery time, a better return policy, or a nearby store could make the difference between a click and a purchase. You'll learn how to give those offers an advantage without burying more relevant products, and how to evaluate whether the change leads to more completed orders.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="idea"
    eyebrow="The idea"
    title="Filter by Distance, Then Boost by Preference"
    intro="Would you still show an offer without free returns? If so, give free returns a boost. If the shopper can only travel 15 km, filter out stores beyond that radius. Within it, distance decay lets you favor shorter trips."
    compact=true
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/idea-maps"
    width="100%" ratio="1110 / 506"
>}}
![Three maps of Amsterdam with simulated pickup offers. The first shows a geo filter with an adjustable radius that removes offers outside it. The second shows score boosting, where free-returns and proximity weights reorder the offers inside the radius and the top five are numbered. The third shows a decay function with a distance bonus that falls to 50% at 5 km and 25% at 7.1 km.](/articles_data/ecommerce-search/idea-maps.png)
{{< /island >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="setup"
    eyebrow="Step 1"
    title="Explore the Product Catalog"
    compact=true
>}}

You'll search 1,123 products from [Wayfair WANDS](https://github.com/wayfair/WANDS) for "writing desk". Reviewers labeled each match **Exact**, **Partial**, or **Irrelevant**, so you can check whether boosting hurts relevance.

Each offer is a Qdrant **point**. Its vector represents the product name and description. Its **payload** stores simulated stock, pickup location, and return policy.

{{< web-only >}}
Choose how you want to follow along.
{{< /web-only >}}

{{< agents-only >}}
Ask whether to use Qdrant Cloud or local Docker unless the reader already chose. Follow only that setup. Skip all Docker commands for Cloud. If setup or a query fails, consult [Qdrant Advisor](https://skills.qdrant.tech/meta/qdrant-advisor/SKILL.md) to troubleshoot.
{{< /agents-only >}}

{{< tabs >}}
{{< tab label="Browser" >}}
{{< web-only >}}
You can go straight to Step 2. There's nothing to install.
{{< /web-only >}}
{{< /tab >}}

{{< tab label="Coding agent" >}}
{{< web-only >}}
Copy the prompt into your coding agent's chat. It will ask whether you want to use Qdrant Cloud or run Qdrant locally.

{{< prompt "prepare-the-wands-collection" >}}

If your agent can't open the link, use **Copy as Markdown** at the top of the page.
{{< /web-only >}}
{{< /tab >}}

{{< tab label="Qdrant Cloud" >}}
{{< web-only >}}
[Create a free Qdrant Cloud cluster](/documentation/cloud-quickstart/#create-a-cluster-with-the-cloud-console) and copy its endpoint and Database API key. Set both in your terminal.
{{< /web-only >}}

{{< agents-only >}}
If `QDRANT_URL` and `QDRANT_API_KEY` are already configured for a tutorial cluster, use them. Otherwise, help the reader sign in or sign up in the browser through [Qdrant Cloud MCP](/documentation/qdrant-mcp/cloud/) or [`qcloud auth login`](/documentation/cloud-automation/cloud-cli/). Provisioning requires manage access.

Confirm the account and get approval before creating a free cluster. Use Cloud MCP or follow the [CLI quickstart](/documentation/cloud-quickstart/) with `--package free2 --wait`. Wait for the cluster to become healthy. If a payment method is required, pause for the reader to complete **Billing Details** in the [Cloud Console](https://cloud.qdrant.io/). If the free tier is unavailable, offer local Docker instead of provisioning a paid cluster.

Use the HTTPS cluster endpoint and a **Database API key** with manage access, never a Cloud Management Key. Cloud MCP cannot create this key. Have the reader set it privately from the cluster's **API Keys** tab, or use `qcloud cluster key create <cluster-id> --name tutorial --wait --json` with approval and capture the key directly into the environment. Never log it or share it in chat.
{{< /agents-only >}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="cloud" >}}

{{< web-only >}}
Create `desks.py` with this setup, then append the Python blocks in order. Use **Reset** before copying if you want the default results.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="setup" >}}

Run the completed script with [uv](https://docs.astral.sh/uv/getting-started/installation/) and `--cloud`. FastEmbed runs on your machine and uploads the vectors to your cluster.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="run-cloud" >}}

Each run creates a new collection and downloads about 96 MB of data. The first run also downloads the embedding model.
{{< /web-only >}}
{{< /tab >}}

{{< tab label="Local Qdrant" >}}
Start a temporary Qdrant server with Docker.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="start" >}}

{{< web-only >}}
Create `desks.py` with this setup, then append the Python blocks in order. Use **Reset** before copying if you want the default results.
{{< /web-only >}}

{{< agents-only >}}
### Run the tutorial

The nine Python blocks form one script, `desks.py`, in reading order. The default run uploads 1,123 offers. Dells ranks fifth before filtering and first within 5 km.
{{< /agents-only >}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="setup" >}}

Run the completed script with [uv](https://docs.astral.sh/uv/getting-started/installation/). Each run creates a new collection and downloads about 96 MB of data. The first run also downloads the embedding model.

{{< agents-only >}}
For Qdrant Cloud, append `--cloud` to this command.
{{< /agents-only >}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="run" >}}
{{< /tab >}}
{{< /tabs >}}

{{< im kind="end-section" >}}

{{< im kind="section"
    id="filter"
    eyebrow="Step 2"
    title="Filter Products by Availability and Location"
    intro="Start with a search for \"writing desk\". Turn the query into a vector using the same embedding model you used for the catalog. Pass that vector to `query_points` to get the five best matches by cosine similarity."
    compact=true
>}}

{{< island
    path="content/documentation/headless/ecommerce-search/filter-vs-boost"
    baselineSnippet="tutorial-ecommerce-search/generated/baseline/python.md"
    width="100%" ratio="1110 / 357"
>}}
The five best matches for "writing desk" are 6.52, 11.63, 9.39, 9.39, and 1.81 km away. Dells is the closest of the five but ranks fifth with a score of 0.880.
{{< /island >}}

The shopper needs an **in-stock desk within 5 km**. Filtering the five results in your application leaves just Dells. The other four are too far away. Yet 344 offers in the catalog meet both requirements.

Filtering after retrieval can only remove results. It misses eligible products that ranked outside the original list. **Filter at query time** with `query_filter` so Qdrant finds the best matches among all offers that meet the shopper's requirements.

Put both conditions in [`must`](/documentation/search/filtering/#must). The same offer must have stock and a pickup location within the radius. An offer with no coordinates fails the distance check.

{{< island
    path="content/documentation/headless/ecommerce-search/filter-vs-boost"
    liveSnippet="tutorial-ecommerce-search/generated/filter/python.md"
    highlightLines="16-19 25"
    width="100%" ratio="1110 / 894"
>}}
![Filtering by stock and a 5 km radius leaves 344 eligible offers. Dells ranks first with a score of 0.880.](/articles_data/ecommerce-search/filter-vs-boost.png)
{{< /island >}}

**Use a filter for any requirement a better match cannot override.** Without `stock`, the sold-out Beckley desk ranks third. With both filters, Dells moves from fifth to first because the four offers ahead of it are too far away. Its similarity score stays at 0.880.

At `radius=15_000`, Dells drops back to fifth. The four stronger matches qualify again. A filter enforces a maximum distance, but it gives closer stores no advantage.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="boost"
    eyebrow="Step 3"
    title="Apply a Fixed Boost to Preferred Offers"
    intro="Your merchandising team wants to promote offers with free returns without hiding more relevant products. How much of an advantage should those offers get?"
    compact=true
>}}

To isolate the effect of boosting, start with in-stock offers within 15 km. The strongest match scores 0.950 without free returns. Brookshire offers free returns but ranks third at 0.884.

Filtering for free returns would remove the strongest match. Instead, use [`FormulaQuery`](/documentation/search/search-relevance/) to add `returns_weight` to the similarity score (`$score`) only for offers with free returns.

{{< island
    path="content/documentation/headless/ecommerce-search/score-lab"
    mode="returns"
    liveSnippet="tutorial-ecommerce-search/generated/returns/python.md"
    highlightLines="10-12"
    width="100%" ratio="1110 / 449"
>}}
With a 0.08 bonus, Brookshire rises from third to first at 0.964. Dells rises from fifth to second at 0.960. The strongest match drops from first to third, still scoring 0.950.
{{< /island >}}

**The weight defines what counts as a close call.** With a bonus of `0.08`, free returns can outweigh a similarity gap smaller than `0.08`. Compare pairs of products from real searches. Choose a weight that lets the better offer win a near tie while keeping clearly more relevant products ahead.

### Rerank Search Results with Prefetch

A product ranked sixth by similarity could be your best offer after boosting. If you retrieve only five products, it never gets that chance.

Move the filtered vector search into [`Prefetch`](/documentation/search/hybrid-queries/) and pass the scoring formula as `query`. In this example, Qdrant retrieves 25 candidates, applies the boost, and returns the five highest-scoring offers in a single request.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="prefetch" highlightLines="2-4 8 10-14 17-18" >}}

A fixed bonus leaves the gap between two qualifying offers unchanged. Brookshire and Dells both offer free returns, so raising the weight can never change their order.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="decay"
    eyebrow="Step 4"
    title="Favor Nearby Offers with Distance Decay"
    intro="Brookshire leads Dells by just 0.004. Is that small difference worth sending a shopper 9.4 km instead of 1.8 km?"
    compact=true
>}}

Keep the 15 km filter. Within that radius, use a [decay function](/documentation/search/search-relevance/#decay-functions) to give nearby stores a larger bonus. Start with two settings.

- **How much can proximity change the ranking?** `proximity_weight` sets the maximum bonus. Set it to `0` to see the ranking from Step 3.
- **How far should the preference reach?** With `midpoint=0.5`, `scale_m` sets the distance where the bonus falls by half. Start with a distance your shoppers routinely travel for pickup.

`GeoDistance` measures straight-line distance in meters. Both bonuses add to the similarity score, so the final score can exceed 1.

At a proximity weight of `0.06`, how does the choice of decay function affect Brookshire, 9.4 km away?

{{< island
    path="content/documentation/headless/ecommerce-search/score-lab"
    liveSnippet="tutorial-ecommerce-search/generated/combined/python.md"
    highlightLines="16-19 22-23"
    width="100%" ratio="1110 / 810"
>}}
![Dells ranks first with a similarity score of 0.880, a free returns bonus of 0.080, and a proximity bonus of 0.055. With a 5 km scale and a 0.06 proximity weight, Brookshire ranks fifth with Gaussian decay, second with exponential decay, and outside the top five with linear decay.](/articles_data/ecommerce-search/score-lab.png)
{{< /island >}}

**Decide when a shorter trip should win.** Pick two searches from your logs. In one, the closer offer should break a near tie. In the other, a farther store has exactly what the shopper asked for. Start with the smallest weight that breaks the tie, then check that the exact match still wins the second search.

**Choose the curve from pickup behavior.** Compare how often shoppers complete orders at different distances for similar products. If a few extra kilometers barely matter on short trips, try Gaussian decay. If shoppers still travel well beyond the usual pickup distance, try exponential decay. Linear decay lets you phase out the bonus entirely. With these settings, it reaches zero at 10 km, but offers remain eligible out to 15 km.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="candidates"
    eyebrow="Step 5"
    title="How Many Products Should You Rerank?"
    intro="Why retrieve 25 candidates to return five results? A stronger boost can bring products from further down the list into the top five, but scoring more candidates takes time."
    compact=true
>}}

Reuse `rank_offers()` from Step 3 with the scoring formula from Step 4. First, rerank all 812 eligible offers to establish a reference top five. Then reduce `candidates` and count how many of those five products you keep.

{{< im kind="cells" cols=2 >}}

{{< im kind="cell" title="Compare prefetch limits" >}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="candidates" highlightLines="5-7 12-13 15" >}}

{{< im kind="end-cell" >}}

{{< im kind="cell" >}}

{{< im kind="frame" >}}

### Top five recovered

`candidates` sets `Prefetch.limit`, the number of offers Qdrant rescores. The final query still returns five. Compare Step 4's proximity weight (`0.06`) with a stronger boost (`0.15`).

| Candidates | Weight 0.06 | Weight 0.15 |
| ---: | ---: | ---: |
| 25 | **5 of 5** | **5 of 5** |
| 15 | **5 of 5** | 4 of 5 |
| 10 | 2 of 5 | 1 of 5 |
| 5 | 2 of 5 | 1 of 5 |

{{< im kind="end-frame" >}}

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

**Start with a large candidate pool and work backward.** Replay representative queries with progressively smaller prefetch limits. Choose the smallest limit that meets your targets for top-five overlap and p95 latency. Repeat the test whenever your ranking rules change.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="evaluate"
    eyebrow="Step 6"
    title="Evaluate Search Quality with Recall and NDCG"
    compact=true
>}}

**Three of the five products changed, yet the relevance score (NDCG@5) stayed at 1.0.** Did search get better? Before you ship the boost, check what the search retrieved, what shoppers saw, and what they bought.

{{< im kind="cells" cols=2 >}}

{{< im kind="cell" title="Did retrieval find the closest matches?" >}}

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="accuracy" highlightLines="6 15-16" >}}

{{< im kind="end-cell" >}}

{{< im kind="cell" title="Recall@5" pairs=true >}}

Step 5 checked whether the shortlist kept the winners **after boosting**. Recall@5 checks retrieval **before boosting**. With the same stock and distance filters, how many of the five closest matches from an exact vector search did the default search find?

**All five matched.** Qdrant can scan a collection this small in full. [Measure recall](/documentation/tutorials-search-engineering/ann-recall/) at catalog scale with your most common filters. If strong matches are missing from the candidate set, investigate retrieval before tuning the boost.

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

### Did boosting hurt relevance?

[NDCG@5](/documentation/search-evaluation/retrieval-relevance/) uses the WANDS ratings to compare each ranking with the best possible ordering of eligible products. Highly relevant products earn more credit near the top.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="relevance" highlightLines="13-14" >}}

With the default weights from Step 4, every product in both lists is an exact match for "writing desk" according to WANDS. That explains the perfect score. The labels can't tell you whether shoppers would travel farther for a better return policy.

For your catalog, review queries where NDCG fell. Which products lost visibility? If a promotion pushes a poor match ahead of the exact product a shopper requested, lower the weight or limit the promotion to broader queries.

### Did the boost lead to more orders?

A/B test the original and boosted rankings with the same filters. For pickup, compare the share of search sessions that lead to a completed pickup. This excludes orders the store later cancels.

For a promotion, compare orders per search session across the whole catalog and for the promoted line. If only the promoted line gains, the boost may simply be shifting demand.

**A perfect match can still be a lost sale.** Use offline relevance tests to catch bad tradeoffs before shoppers see them. Then use completed orders to decide whether the new ranking earns its place in production.

{{< im kind="end-section" >}}

{{< im kind="section"
    id="next"
    eyebrow="Next steps"
    title="Use Your Own Catalog"
    compact=true
    sub=true
>}}

**Store one point per offer.** Give each product and store combination a stable ID so a stock update at one store won't overwrite another store's offer. Create [payload indexes](/documentation/manage-data/indexing/#payload-index) before uploading so Qdrant can build filter-aware edges in the HNSW graph.

**Recheck weights when you change embedding models.** A new model can produce different gaps between similarity scores. Replay queries where the preferred offer should win and ones where a stronger match should stay ahead. Validate your chosen weights on a separate set of queries.

{{< im kind="cells" cols=3 >}}

{{< im kind="cell" tag="Reference" title="Geo Search" >}}

Choose a [geo filter](/documentation/search/geo-search/) or explore how a [geo index speeds up radius filters](/documentation/tutorials-search-engineering/geo-search/).

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Reference" title="Score Boosting" >}}

Try other [decay functions and scoring expressions](/documentation/search/search-relevance/).

{{< im kind="end-cell" >}}

{{< im kind="cell" tag="Tutorial" title="Sparse Embeddings on ESCI" >}}

Learn how to [fine-tune sparse embeddings on Amazon ESCI](/documentation/tutorials-search-engineering/sparse-embeddings-ecommerce-part-1/).

{{< im kind="end-cell" >}}

{{< im kind="end-cells" >}}

### Clean Up

On Qdrant Cloud, remove the tutorial collections when you're done. Each run prints the name of the collection it created.

If you started the temporary server in Step 1, stop it when you're done. Docker removes the container and its collections.

{{< code-snippet path="/documentation/headless/snippets/tutorial-ecommerce-search/" block="stop" >}}

{{< im kind="end-section" >}}
