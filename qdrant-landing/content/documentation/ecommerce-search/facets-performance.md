---
title: "Build a Fast Facet Panel for Large Catalogs"
short_description: "Store product attributes so that facet counts stay fast on the largest category pages, and build the same panel for search results."
description: "Use Qdrant facet requests to build the filter panel of a product page. Compare two ways to store attributes, and measure speed, load, updates, and memory on a catalog of 427,000 products."
weight: 111
author: Clelia Bertelli
date: 2026-12-18T00:00:00+00:00
draft: false
keywords:
  - e-commerce faceted search
  - facet counts
  - product filter panel
  - Qdrant facet API
  - payload index
  - large product catalog
---

# Build a Fast Facet Panel for Large Catalogs

A shopper opens the Industrial & Scientific department of your marketplace, and the left side of the page lists the brands, materials, and voltages found in that department, each with the number of products behind it. That list is a facet panel, and Qdrant produces its counts with a [facet request](/documentation/manage-data/payload/#facet-counts). On a small page the request is cheap, but a department of a large catalog can hold hundreds of thousands of products, and every product carries its own list of attributes, so the way you store those attributes decides whether the panel appears instantly or after several seconds.

This guide follows one catalog through the problems that appear when a facet panel has to grow with it, and each section answers one question:

- How should you store product attributes so that the panel stays fast on the largest pages?
- Are the approximate counts that Qdrant returns by default accurate enough to show to shoppers?
- What happens to the panel when many shoppers load pages at the same time?
- How do you add a new attribute to a live catalog, and what does it cost?
- How much memory does the faster storage layout need, and how many attributes can you afford to index?
- How do you build the panel for a page of search results, which has no category to filter by?

The answers lead to three decisions that you can carry into your own pipeline:

- **Store:** Give every attribute that appears in a panel its own indexed payload field, and send one small facet request per attribute, in parallel.
- **Budget:** Measure the memory of your attribute indexes on your own data, in two batches, and index only the attributes that a panel shows.
- **Search:** For a page of search results, find the shopper's category with a search for only the top 10 products and facet that category, because counting up to a thousand results in your application costs more time and stays further from the true counts.

{{< accordion >}}
- title: "How We Tested"
  content: |
    We used the Industrial and Scientific category of the [Amazon Reviews 2023 dataset](https://amazon-reviews-2023.github.io/) from the McAuley Lab, which has 427,564 products, 2,811 distinct attribute names, and a category tree with three levels. Everything ran on a single-node Qdrant Cloud cluster v1.20.2, with 32GB of RAM and 8vCPUs. Each measurement ran once without being recorded, to warm the cluster, and then several times, and we report the median unless we say otherwise. We read the time that Qdrant reports for each request as the server time, and we measured the full round trip as the client time. The pages in our tests range from about 100 products to the whole department tree: the top-level page holds about 390,000 products, the four mid-level pages that we used hold between about 9,000 and 44,000, and the smallest pages hold between about 100 and 2,500.

    For the part about search pages, we took 2,000 product titles as shopper queries and removed those products from the catalog. We embedded the remaining products with `ibm-granite/granite-embedding-125m-english`, and we compared each approach to building the panel with counts taken over the 10,000 nearest products of each query.

    The [benchmark repository](https://github.com/qdrant-labs/facets-benchmark) contains all the code and the raw results.
{{< /accordion >}}

## Count Attribute Values with a Facet Request

A facet request returns the most common values of one payload field among the points that match a filter, together with the count of each value. To build the panel of a category page, you filter on the category and ask for the values of each attribute that the panel shows. The field that you count needs a keyword index, and the field that you filter on needs an index that supports matching, which is also a keyword index for a category name:

```python
from qdrant_client import QdrantClient, models

# use your cluster URL and API key
client = QdrantClient(url="<YOUR_QDRANT_CLOUD_URL>", api_key="<YOUR_API_KEY>")

for field_name in ["cat_l2", "attr_Brand"]:
    client.create_payload_index(
        collection_name="products",
        field_name=field_name,
        field_schema=models.PayloadSchemaType.KEYWORD,
        wait=True,
    )

category_page = models.Filter(
    must=[
        models.FieldCondition(
            key="cat_l2", match=models.MatchValue(value="Cutting Tools")
        )
    ]
)

brands = client.facet(
    collection_name="products",
    key="attr_Brand",
    facet_filter=category_page,
    limit=100,
)
```

Two defaults deserve attention before you build on this call: 

- A facet request returns only 10 values unless you set `limit`, so a panel that silently cuts off its values will look correct on small pages and wrong on large ones, and you should set the limit to the number of values that you want to show.
- The counts are also approximate unless you set `exact=True`, and later we will measure whether and how much exactness matters.

## Store Attributes in One Field per Attribute

The first question is where the attributes should live in the payload, and a catalog offers two natural answers: 

1. Keep every attribute of a product as a tag in a single list, such as `"Brand=Acme"` and `"Material=Steel"`, so that one facet request on that list returns the counts of every name and value pair of the page at once, and your application groups them by attribute name. 
2. Give each attribute its own payload field, such as `attr_Brand` and `attr_Material`, so that the panel needs one small facet request for each attribute that it shows, and the requests can run in parallel.

```python
# one list of tags: a single field holds every attribute
tag_payload = {"attrs": ["Brand=Acme", "Material=Steel", "Voltage=24V"]}

# one field per attribute: each field holds one value
attribute_payload = {
    "attr_Brand": "Acme",
    "attr_Material": "Steel",
    "attr_Voltage": "24V",
}
```

The single list looks simpler, since it needs one index and one request, but a facet request must count every tag of every product on the page, and a large catalog has thousands of distinct name and value pairs, most of which the panel never shows. One field per attribute counts only the values of the attributes that the panel needs. On the largest page of our catalog, with about 390,000 products, the tag list took about four seconds of server time, while the per-attribute requests together stayed around ten milliseconds, and the gap shrank on smaller pages without ever closing.

{{< chart id="facet-panel/page-size" caption="Server time of a facet panel, in milliseconds on a logarithmic axis, for pages from about 100 to about 390,000 products, with one line for the list of tags and one for the attribute fields." >}}

Neither the number of attributes in the panel nor the number of filters that the shopper had already selected changed which layout was faster. A shopper who narrows the page makes the tag list faster only because the page gets smaller, and the per-attribute layout stayed fast throughout.

The following function runs the per-attribute panel. It sends all facet requests at once, because they are independent, and the panel waits only for the slowest one:

```python
import asyncio

from qdrant_client import AsyncQdrantClient, models

async_client = AsyncQdrantClient(
    url="<YOUR_QDRANT_CLOUD_URL>", api_key="<YOUR_API_KEY>"
)


async def facet_panel(
    page: models.Filter, attributes: list[str], limit: int = 100
) -> dict[str, list[models.FacetValueHit]]:
    responses = await asyncio.gather(
        *(
            async_client.facet(
                collection_name="products",
                key=field_name(attribute),
                facet_filter=page,
                limit=limit,
            )
            for attribute in attributes
        )
    )
    return {
        attribute: response.hits
        for attribute, response in zip(attributes, responses)
    }
```

{{< accordion >}}
- title: "How to Turn Attribute Names into Field Names"
  content: |
    An indexed field name accepts only letters, digits, hyphens, and underscores, while product attributes such as "Country of Origin" contain spaces and other characters. The `field_name` function that the panel code calls turns every other byte of the attribute name into an underscore followed by three digits, and it escapes the underscore itself, so two different attribute names can never end up in the same field:

    ```python
    def field_name(attribute: str) -> str:
        parts = []
        for byte in attribute.encode("utf-8"):
            char = chr(byte)
            if char.isascii() and (char.isalnum() or char == "-"):
                parts.append(char)
            else:
                parts.append(f"_{byte:03d}")
        return "attr_" + "".join(parts)
    ```
{{< /accordion >}}

## Check That Approximate Counts Are Accurate Enough

Faster counts raise the question of whether they are right, because a facet request counts approximately by default and an exact count costs more. We compared both modes on pages from every level of the category tree, from about 100 products up to about 390,000, for both layouts, and the approximate counts matched the exact counts on every value that we compared. The exact mode was slower for the attribute fields on every page, and for the tag list on the larger pages, where an exact count of the largest page, with about 390,000 products, did not finish within the time limit that we set. The tag list was the one exception: on the smallest pages, with up to a few thousand products, its exact count finished faster than its approximate count.

{{< chart id="facet-panel/approximate-vs-exact" caption="Server time in milliseconds of a facet panel with approximate and with exact counts at three page levels, for the tag list. The exact count on the largest page has no bar because it reached the time limit." caption2="Server time in milliseconds of a facet panel with approximate and with exact counts at three page levels, for the attribute fields." >}}

On this catalog, then, an approximate count is the right default for a panel, since it showed the same numbers as the exact mode and, with the attribute fields, cost less on every page. Your catalog may behave differently, so compare the two modes offline on a sample of your own pages before you rely on this, and keep `exact=True` for places where a shopper or a report needs a guaranteed number.

## Keep Up When Many Shoppers Arrive at Once

A panel that is fast for one shopper can still fail on a busy day, since every page view sends its requests to the same cluster. To see how each layout behaves under load, we raised the number of shoppers who loaded the same page of about 44,000 products at the same time and recorded how many panels the cluster completed each second, how long the slowest shoppers waited, and how much processor time each panel used.

{{< chart id="facet-panel/shoppers" caption="Panels completed per second, wait time of the slowest 5% of shoppers, and processor time per panel, each on a logarithmic axis, for 1 to 32 shoppers who load the same page at the same time, with one line for each layout." >}}

The tag list reached its limit with only eight shoppers, after which more shoppers did not produce more panels and only made each shopper wait longer, until the typical shopper waited more than ten seconds. The per-attribute layout handled around a hundred times more panels per second before it flattened, and each panel used about twenty times less processor time, so the same node can serve a far larger audience.

You can turn the processor time per panel into a capacity plan for your own traffic. Estimate how many panels per second you expect at your busiest moment, and measure the processor seconds that one panel uses on your cluster. Every core of a node supplies one second of processor time per second, so the share of the node that your panels need is:

$$
\text{node load} = \frac{\text{panels per second at peak} \times \text{CPU seconds per panel}}{\text{number of cores}}
$$

A load below 1 means that the node can serve the traffic, and you should keep it well below 1, because a node that runs out of processor time starts to throttle requests. As an example, take a node with 8 cores, like our test cluster, and 100 panels per second at peak. With the attribute fields, a panel used about 0.04 processor seconds, so the load is 100 × 0.04 / 8, which is about 0.5, or half of the node. With the tag list, a panel used about 0.7 processor seconds, so the load is 100 × 0.7 / 8, which is almost 9 times (!) what the node can supply.

## Add a New Attribute to a Live Catalog

Catalogs change, and a merchandising team will eventually ask for a new attribute in the panel, such as a certification or a connector type. We tested this on one department of about 44,000 products, where 83% of the products changed, and we compared two ways of doing it: rebuilding the tag list of every changed product, and writing one new field for each changed product.

Writing one new field needs a call that adds a field without touching the others. In Qdrant, `set_payload` merges the new fields into the existing payload, while `overwrite_payload` replaces the whole payload, so using the wrong one erases every other attribute of the product. Grouping the products by their new value keeps the number of calls low:

```python
from collections import defaultdict


def add_attribute(attribute: str, values: dict[int, str]) -> None:
    ids_by_value: dict[str, list[int]] = defaultdict(list)
    for point_id, value in values.items():
        ids_by_value[value].append(point_id)

    key = field_name(attribute)
    for value, ids in ids_by_value.items():
        client.set_payload(
            collection_name="products",
            payload={key: value},
            points=ids,
            wait=True,
        )

    # the new field needs an index before it can be faceted
    client.create_payload_index(
        collection_name="products",
        field_name=key,
        field_schema=models.PayloadSchemaType.KEYWORD,
        wait=True,
    )
```

{{< chart id="facet-panel/new-attribute-steps" caption="Client time in seconds of each step of adding one attribute to a page of about 44,000 products, with one bar for each layout. The tag list has no index step." >}}

Adding the attribute cost about the same with both layouts. Writing the new field for the changed products took about as long as rebuilding their tag lists, because Qdrant reads and rewrites the whole payload of a point whichever call you use, so sending less data does not make the update faster. The attribute fields have one extra step, since the new field needs a keyword index before you can facet it, and that index took about a second on this page. The cost of adding an attribute is therefore similar for both layouts, and it should not decide which one you choose.

The two layouts differ in what the panel does afterwards. The panel for the new attribute answered in a couple of milliseconds from its own field, while the tag list needed about a quarter of a second to count the same values. The existing panels of the attribute fields also stayed fast while the write ran, and their median server time rose from about one millisecond to about three.

{{< chart id="facet-panel/panel-during-change" caption="Median server time of one panel, in milliseconds on a logarithmic axis, before, during, and after the new attribute is written, with one line for each layout." >}}

## Budget Memory for the Indexes

One field per attribute means one index per attribute, so the next question is how many indexes a node can hold. We added indexes in steps up to a thousand and recorded the memory that Qdrant allocated after each step. The first ten indexes added about 0.6 GB, and after that memory grew in a nearly straight line, at about 24 MB for each further index on our catalog. The time to build the indexes grew in the same way, so that a thousand indexes needed more than an hour of build time and about 25 GB of additional memory. The single index on the tag list added about as much memory as the first ten attribute indexes.

{{< chart id="facet-panel/index-cost" caption="Memory added in gigabytes and build time in minutes, for 1 to 1,000 indexes, with one line for the attribute fields and a single point for the tag list at one index." >}}

The practical consequence is that the attribute fields use more memory than the tag list as soon as a panel needs more than about ten indexed attributes, and the difference grows with every attribute, so the faster panel is paid for with memory. A panel only shows the most useful attributes of a category, so index those and leave the rest in the payload for the product page. In our test, a panel showed the ten most common attributes of a category, and the whole set of pages that we used needed fewer than a hundred indexes, which is about 3 GB of memory.

To budget your own catalog, create the indexes of your panel attributes on a copy of your data in two batches of ten, and read the memory that Qdrant allocated after each batch from the telemetry of your node. The growth of the second batch, divided by ten, is the cost $c$ of one further index, and the memory that you need for $n$ indexed attributes is about:

$$
M_{10} + (n - 10) \times c
$$

Here $M_{10}$ is the memory added by the first batch. The cost per index depends on how many products carry the attribute, so use attributes that are common and attributes that are rare in the batches.

## Build the Panel for a Search Page

Everything so far assumed a page with a clear definition, such as a category, where a filter selects the products and a facet request counts them. A page of search results has no such definition, since it consists of whatever the query happens to find, and the panel should still describe those products. This section compares three approaches to building it, and we call them Count, Two-step, and Direct:

1. **Count.** Search for the top 100, 500, or 1,000 products, return only the panel fields in the payload, and count the values in your application.
2. **Two-step.** Search for the top 10 products, take their most common category, and then send the per-attribute facet requests for that category.
3. **Direct.** When your application already knows the category, for example because the shopper searched from a category page, send the facet requests for it directly, without any search.

Count needs no extra index, and the following code shows it:

```python
from collections import Counter


def count_results(
    query_vector: list[float], attributes: list[str], top: int = 500
) -> dict[str, Counter[str]]:
    fields = [field_name(attribute) for attribute in attributes]
    points = client.query_points(
        collection_name="products",
        query=query_vector,
        limit=top,
        with_payload=fields,
        with_vectors=False,
    ).points

    counts = {attribute: Counter() for attribute in attributes}
    for point in points:
        for attribute, field in zip(attributes, fields):
            if field in point.payload:
                counts[attribute][point.payload[field]] += 1
    return counts
```

Two-step adds a short search in front of the panel code that you saw earlier:

```python
def category_of_best_matches(query_vector: list[float]) -> str:
    points = client.query_points(
        collection_name="products",
        query=query_vector,
        limit=10,
        with_payload=["cat_l2"],
        with_vectors=False,
    ).points
    categories = Counter(
        point.payload["cat_l2"] for point in points if "cat_l2" in point.payload
    )
    return categories.most_common(1)[0][0]
```

We compared the three approaches on 1,824 shopper queries. Count runs a larger search, which returns up to 1,000 products with their payload fields. Two-step runs a search for only 10 products and then the facet requests, and we added the two times together. Direct runs no search, and in our test it used the category of the query's own product, which a real application cannot know for every search, so it is the best case. 

To score the accuracy, we took, as the true counts, the counts over the 10,000 exact nearest neighborsto each query, and we compared each panel with them in two ways: 

1. The gap between the percentage of products that each value covers in the panel and in the true counts: if 60 of the 100 products that have a brand are Acme products, Acme covers 60%, and a panel that shows 55% is 5 percentage points away, and we average this gap over all values.
2. How many of the three most common values of each attribute the panel shows correctly.

{{< chart id="facet-panel/search-page-time" caption="Client time in milliseconds of each approach to building the panel of a search page, with the median and the 95th percentile as two bars for each approach." >}}

Count came closer to the true percentages as it used more results, but the improvement came slowly, while the time kept growing with every extra result. Even with 1,000 results the gap of Count stayed almost three times larger than the gap of Two-step, and the worst 5% of pages were off by more than ten percentage points.

{{< chart id="facet-panel/search-page-accuracy" caption="Gap in percentage points between the percentage of products that each value covers in each approach and in the true counts, with the average and the 95th percentile of the gap for each approach." caption2="Percent of the true top three values of each attribute that each approach shows, with the average and the 5th percentile for each approach." >}}

Two-step was almost as accurate as Direct, and it needs no knowledge of the category in advance. One query in our test returned no category in its top 10, so a production version needs a fallback for that case, such as Count with the top 100 results. Choose Two-step when your search results map to your category tree, and choose Count when you cannot index a category field, accepting that the counts will be less accurate.

## Put It into Your Pipeline

The measurements point to the following changes, listed in the order in which we would make them:

1. Index the category field and one field per attribute that a panel shows, and send one facet request per attribute in parallel, with `limit` set to the number of values you display.
2. Escape attribute names into valid field names with a reversible function, so that two attributes never share a field.
3. Leave `exact` off for the panel, and compare approximate and exact counts on a sample of your own pages once.
4. Estimate the memory of your indexes from two measured batches of indexes, and index only the attributes that panels show.
5. Add new attributes with `set_payload` and never with `overwrite_payload`, and create the index for the new field in the same job.
6. Estimate capacity from the processor time of one panel on your own cluster.
7. For search pages, use Two-step: search for the top 10, facet their most common category, and keep Count with the top 100 results as a fallback for queries whose top 10 has no category.

Our catalog is a public one, with real attributes but a single node and a single dataset, so the exact numbers will differ on your data, while the shape of the results should hold. Run the [benchmark code](https://github.com/qdrant-labs/facets-benchmark) on your own catalog before you commit to a layout. The [payload documentation](/documentation/manage-data/payload/) covers facet requests and payload updates in detail, and the [indexing documentation](/documentation/manage-data/indexing/) explains how payload indexes are built and stored.
