---
title: "Fast Faceted Search for Large Product Catalogs"
short_description: "Speed up faceted search on large product catalogs by storing attributes so that facet counts stay fast on the largest category pages, even with thousands of attributes, and by building the same facets for search results."
description: "Use Qdrant facet requests to speed up faceted search and build the filter panel of a product page. Compare three ways to store attributes, and measure speed, load, updates, and memory on a catalog of 427,000 products."
weight: 111
author: Clelia Bertelli
date: 2026-12-22T00:00:00+00:00
draft: false
keywords:
  - faceted search
  - e-commerce faceted search
  - facet counts
  - product filter panel
  - Qdrant facet API
  - payload index
  - shared payload fields
  - large product catalog
---

# How to Speed Up Faceted Search for Large Product Catalogs

A shopper opens the Industrial & Scientific department of your marketplace, and the left side of the page lists the brands, materials, and voltages found in that department, each with the number of products behind it. That list is a facet panel, the visible part of faceted search, and Qdrant calculates its counts with a [facet request](/documentation/manage-data/payload/#facet-counts). On a small catalog this request is cheap, but a department with hundreds of thousands of products can take several seconds to produce its panel unless the attributes are stored in a layout that suits the request, and the problem gets worse as the catalog grows, because a catalog with thousands of attribute names cannot give every attribute an index without paying for it in memory.

This guide gives four rules for building a facet panel that keeps up with its catalog. Each section starts with what to do and why, then shows what we measured on a public catalog of 427,000 products, and ends with the cases in which you might choose differently, while the code stays in accordions that you can open when you implement.

The four rules are:

- **Store:** Give each attribute that appears in a panel its own indexed payload field and send one small request per attribute, in parallel, because the alternative, a single list of `Name=Value` tags counted by one request, was the slowest layout on every page we tested and used up the resources of the server with only a handful of shoppers. (Jump to: [How to Store Product Attributes for Fast Faceting](#how-to-store-product-attributes-for-fast-faceting), [Are Approximate Facet Counts Accurate Enough?](#are-approximate-facet-counts-accurate-enough), [Plan Capacity for Many Shoppers at Once](#plan-capacity-for-many-shoppers-at-once), [Add Product Attributes Without Rebuilding the Collection](#add-product-attributes-without-rebuilding-the-collection).)
- **Budget:** Index only the attributes that panels show, because every index costs memory and build time, and measure that cost on your own data, since a few dozen indexes cost little while hundreds start to matter. (Jump to: [Estimate Memory Usage for Attribute Indexes](#estimate-memory-usage-for-attribute-indexes).)
- **Scale:** When panels need more attributes than your budget allows, let attributes that never appear on the same page share a field: on our catalog, 407 attributes fit into 70 fields, with the same speed and accuracy as one field per attribute and with a fraction of the memory. (Jump to: [Reduce Memory Usage by Sharing Attribute Fields](#reduce-memory-usage-by-sharing-attribute-fields).)
- **Search:** For a page of search results, find the category of the best matches and build the panel for that category, unless the panel has to describe exactly the results that the shopper sees, in which case you count those results in your application. (Jump to: [How to Add Facets to Vector Search Results](#how-to-add-facets-to-vector-search-results).)

In between, the guide checks that these choices still hold when you need accurate counts, when many shoppers load pages at once, and when the catalog changes.

{{< accordion >}}
- title: "How We Tested"
  content: |
    We used the Industrial and Scientific category of the [Amazon Reviews 2023 dataset](https://amazon-reviews-2023.github.io/) from the McAuley Lab, which has 427,564 products, 2,811 distinct attribute names, and a category tree with three levels. We ran everything on a single-node Qdrant Cloud cluster (v1.20.2) with 32GB of RAM and 8 vCPUs. Each measurement ran once to warm the cluster and then several times, and we report the median unless we say otherwise, using the time that Qdrant reports for a request as the server time and the full round trip as the client time. Our pages range from about 100 products to the whole department tree: the top-level page holds about 390,000 products, the four mid-level pages that we used hold between about 9,000 and 44,000, and the smallest pages hold between about 100 and 2,500. Three choices in this setup affect how you read the comparisons, so the next paragraphs explain them.

    The first choice is the limit of the tag list request. Because that request counts every name and value pair of a page, we set its `limit` to the number of distinct pairs on the page, which was about 106,000 on the page of the load test, so that no count was cut off. A smaller limit would have returned fewer pairs and could have dropped values that the panel needs, and the tag list would then not have returned the same panel as the other layouts.

    The second choice is how we measured load. A panel on attribute fields or shared fields sends several requests at once and the shopper waits only for the slowest one, so we report that time as the server time of the panel, but the cluster does the work of all the requests together, and no single request reports it. For the load test we therefore read the total processor seconds of the Qdrant container from the metrics that Qdrant Cloud exposes for the node, before and after each run, and divided the difference by the number of panels that the run completed.

    The third choice is where the shared fields get their attribute lists. They need a list of the attributes that the panel of each page can show, and because our catalog has no such list, we took the 20 most common attributes of each page in the first three levels, skipped those with more than 100 values, and treated the result as the panels of the catalog. If your merchandising team keeps its own lists, use those instead.

    For the search pages, we took 2,000 product titles as shopper queries and removed those products from the catalog, then embedded the remaining products with `ibm-granite/granite-embedding-125m-english`, and compared each approach with the counts over the 10,000 nearest products of each query.

    The [benchmark repository](https://github.com/qdrant-labs/facets-benchmark) contains all the code and the raw results.
{{< /accordion >}}

## Get Product Counts per Attribute with a Facet Request

A facet request answers a question such as "how many products does each brand have in this category?": you choose one payload field, such as the brand, and a filter, such as the category, and Qdrant returns the most common values of that field among the matching products, each with its count. To build the panel of a category page, you therefore send one such request for every attribute that the panel shows, and both the field that you count and the category field that you filter on need a keyword index:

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

- A facet request returns only 10 values unless you set `limit`, so a panel that cuts off its values silently looks correct on small pages and wrong on large ones, and you should set `limit` to the number of values that you want to show.
- The counts are approximate unless you set `exact=True`, and a later section checks whether that matters for a panel.

## How to Store Product Attributes for Fast Faceting

A facet request does work in proportion to the number of values that it counts, so the best layout is the one in which each request counts the values of a single attribute and nothing else. A catalog has three natural layouts, which differ in how much each request has to count:

1. **Tag list.** Every attribute of a product is stored as a tag in one list, such as `"Brand=Acme"` and `"Material=Steel"`, so that a single facet request counts every name and value pair on the page and your application then groups the pairs by attribute name.
2. **Attribute fields.** Each attribute is stored in its own payload field, such as `attr_Brand` and `attr_Material`, so that the panel sends one small facet request for each attribute that it shows and the requests run in parallel.
3. **Shared fields.** The values of several attributes are stored in one field, each value written together with the name of its attribute, such as `"attr_Brand|Acme"`, so that the panel still sends one request for each attribute while attributes that never appear on the same page can use the same field, as a later section explains.

```python
# one list of tags: a single field holds every attribute
tag_payload = {"attrs": ["Brand=Acme", "Material=Steel", "Voltage=24V"]}

# one field per attribute: each field holds one value
attribute_payload = {
    "attr_Brand": "Acme",
    "attr_Material": "Steel",
    "attr_Voltage": "24V",
}

# shared fields: a field holds the values of several attributes, with their names
shared_payload = {
    "facet_00": ["attr_Brand|Acme"],
    "facet_01": ["attr_Material|Steel"],
    "facet_02": ["attr_Voltage|24V"],
}
```

The tag list looks simpler because it needs one index and one request, but that request counts every tag of every product on the page, including the many tags that the panel never shows. In our tests this made the tag list the slowest layout on every page, even the smallest ones, and the gap to the other two layouts grew with the size of the page. We did not profile the server, but the likely reason is the size of the field: the tag field holds about a million different tags for the whole catalog, while a panel attribute holds at most a hundred values, and Qdrant plans how to count a field according to how many distinct values it holds, so a very large field stays expensive even when the page is small. The attribute fields and the shared fields were equally fast, which means that the choice between them depends on cost, and the next sections measure that cost.

{{< chart id="facet-panel/page-size" caption="Server time of a facet panel, in milliseconds on a logarithmic axis, for pages from about 100 to about 390,000 products, with one line for the tag list, one for the attribute fields, and one for the shared fields." >}}

The ranking did not change with the number of attributes in the panel, and the tag list also stayed the slowest after a shopper selected filters and only a few products were left.

The following function builds the panel of the attribute fields, and it sends all facet requests at once because they do not depend on each other, so that the panel waits only for the slowest one:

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
    A field name that you index can contain only letters, digits, hyphens, and underscores, while product attributes such as "Country of Origin" contain spaces and other characters. The `field_name` function that the panel code calls therefore replaces every other byte of the attribute name with an underscore and three digits and also escapes the underscore itself, so that two different attribute names never end up in the same field:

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

## Are Approximate Facet Counts Accurate Enough?

A facet request counts approximately by default, and an exact count costs more, so the question is whether shoppers ever see a difference. Approximate counts are the right default for a panel as long as they show the same numbers as the exact mode on your catalog, which you can check offline on a sample of your own pages, and you can keep `exact=True` for the places where a shopper or a report needs a guaranteed number.

In our tests the approximate counts matched the exact counts on every value that we compared, for all three layouts and on pages from every level of the category tree, and the exact mode cost more for the attribute fields and the shared fields on every page. It also cost more for the tag list on the larger pages, where the exact count of the largest page did not finish within our time limit, and the only exception was the tag list on the smallest pages, where the exact count was faster than the approximate one.

{{< chart id="facet-panel/approximate-vs-exact" caption="Server time in milliseconds of a facet panel with approximate and with exact counts at three page levels, for the tag list. The exact count on the largest page has no bar because it reached the time limit." caption2="Server time in milliseconds of a facet panel with approximate and with exact counts at three page levels, for the attribute fields." caption3="Server time in milliseconds of a facet panel with approximate and with exact counts at three page levels, for the shared fields." >}}

## Plan Capacity for Many Shoppers at Once

A panel that is fast for one shopper can still fail on a busy day, because every page view sends its requests to the same cluster, and the number of panels that a node can serve at once depends on the processor time that one panel uses, added up over all of its requests. For this reason you should measure that total on your own cluster and not the latency of a single request, since the shopper waits only for the slowest request while the node does the work of all of them.

In our tests we raised the number of shoppers who loaded the same page at the same time. The tag list stopped producing more panels early, so every additional shopper only waited longer, while the two field layouts kept serving more shoppers with a small fraction of the processor time per panel that the tag list used, and the shared fields stayed close to the attribute fields on every measure.

{{< chart id="facet-panel/shoppers" caption="Panels completed per second, wait time of the slowest 5% of shoppers, and processor time per panel, each on a logarithmic axis, for 1 to 32 shoppers who load the same page at the same time, with one line for each layout." >}}

The size of the gap depends on your catalog and on the limit that you give the tag list request, which is why a ratio from our test cannot replace a measurement on your data. The "How We Tested" accordion at the top of this guide explains how we measured the processor time and which limit the tag list used.

To turn the processor time per panel into a capacity plan, estimate how many panels per second you expect at your busiest moment and measure the processor seconds that one panel uses on your cluster. Each core of a node supplies one second of processor time per second, so the share of the node that your panels need is:

$$
\text{node load} = \frac{\text{panels per second at peak} \times \text{CPU seconds per panel}}{\text{number of cores}}
$$

A load below 1 means that the node can serve the traffic, and you should stay well below 1, because a node that runs out of processor time starts to throttle requests. In our test, the peak traffic that used about half of an 8-core node with either field layout was several times more than the same node could supply with the tag list.

## Add Product Attributes Without Rebuilding the Collection

Catalogs change, and sooner or later a merchandising team will ask for a new attribute in the panel, such as a certification or a connector type. In every layout, adding an attribute costs one write for each product that gets a value, because Qdrant rewrites the whole payload of a point on every update, so the layout decides only what else you have to do: whether the new field needs an index, whether the write must merge with values that already exist, and how much a full rebuild costs.

Two rules keep this update safe. First, use `set_payload` and never `overwrite_payload`, because `set_payload` merges the new fields into the existing payload while `overwrite_payload` replaces the whole payload and erases every other attribute of the product. Second, when you use shared fields, read the current values of the shared field before you write, because another attribute may already hold values in that field and `set_payload` replaces the whole value of a key. The following accordion shows both updates.

{{< accordion >}}
- title: "How to Write a New Attribute"
  content: |
    The first function adds an attribute to the attribute fields: it groups the products by their new value to keep the number of calls low, and it then creates the keyword index that the new field needs:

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

    The second function adds an attribute to a shared field: it reads the current list of the field for the changed products and writes the merged list, so that the values of the other attributes survive, although a production update pays for that read, which our timing does not include:

    ```python
    def add_to_shared_field(
        field: str, attribute: str, values: dict[int, str]
    ) -> None:
        prefix = field_name(attribute) + "|"
        current = {
            point.id: point.payload.get(field, [])
            for point in client.retrieve(
                collection_name="products",
                ids=list(values),
                with_payload=[field],
            )
        }
        client.batch_update_points(
            collection_name="products",
            update_operations=[
                models.SetPayloadOperation(
                    set_payload=models.SetPayload(
                        payload={field: current.get(point_id, []) + [prefix + value]},
                        points=[point_id],
                    )
                )
                for point_id, value in values.items()
            ],
            wait=True,
        )
    ```
{{< /accordion >}}

In our test on one department, the three layouts needed about the same time to write the new data, because Qdrant spends that time rewriting the payloads and not receiving data. The attribute fields needed one extra step, a keyword index for the new field, whereas the shared fields needed none, because the new attribute received a field that already had an index, and a new shared field with its own index is needed only when every existing field belongs to an attribute that appears together with the new one.

{{< chart id="facet-panel/new-attribute-steps" caption="Server time in seconds of each step of adding one attribute to a page of about 44,000 products, with one bar for each layout. A layout without a bar for the index step did not need that step." >}}

Rebuilding the whole collection is where the layouts differ, and the shared fields were clearly the slowest, because each product writes values into many indexes while the attribute fields needed only the few indexes of the panel that we tested. This comparison favors the attribute fields, since the shared fields cover every attribute that any page shows, and the attribute fields would need an index for each of those attributes to do the same.

While the write ran, the existing panels stayed fast in both field layouts, and the panel of the new attribute answered quickly from its own field, whereas the tag list needed far longer to count the same values.

{{< chart id="facet-panel/panel-during-change" caption="Median server time of one panel, in milliseconds on a logarithmic axis, before, during, and after the new attribute is written, with one line for each layout." >}}

## Estimate Memory Usage for Attribute Indexes

Every attribute field needs an index, and every index costs memory and build time, so the number of indexes that you can afford limits the number of attributes in your panels. Because the cost of each additional index is roughly constant, the total grows in a nearly straight line with the number of indexes, which is why you should index only the attributes that panels show and leave the rest in the payload for the product page.

In our tests, memory and build time grew steadily as we added indexes up to a thousand, and the single index of the tag list cost about as much as the first few attribute indexes. An index on a shared field costs the same as an index on an attribute field, so shared fields save memory by needing fewer indexes and not by making each index cheaper.

{{< chart id="facet-panel/index-cost" caption="Memory added in gigabytes and build time in minutes, for 1 to 1,000 indexes, with one line for the attribute fields, one line for the shared fields that stops at the 70 fields that our catalog needs, and a single point for the tag list at one index." >}}

To budget your own catalog, create the indexes of your panel attributes on a copy of your data in two batches of ten, and read the memory that Qdrant allocated after each batch from the telemetry of your node. The growth of the second batch, divided by ten, is the cost $c$ of one more index, and the memory that you need for $n$ indexed attributes is about:

$$
M_{10} + (n - 10) \times c
$$

Here $M_{10}$ is the memory added by the first batch, and because the cost per index depends on how many products carry the attribute, you should include both common and rare attributes in the batches.

## Reduce Memory Usage by Sharing Attribute Fields

An index belongs to a field and not to an attribute, so the memory budget above does not have to limit the number of attributes. If attributes never appear on the same page, they can share one field, because a request on that field then counts the values of only one attribute for any page, and most attributes in a large catalog qualify, which makes the number of indexes follow the longest list of attributes that one page can show and not the size of the catalog.

For example, the drills department shows Voltage and Chuck Size, while the cleaning brushes department shows Bristle Material and Brush Length. No page shows Voltage and Bristle Material together, so both can use the field `facet_00`, which then holds values such as `Voltage|24V` and `Bristle Material|Nylon`, and on a drills page the request on `facet_00` returns only Voltage values, because only drills carry them. Chuck Size and Brush Length can share `facet_01` in the same way, whereas two attributes of the same page, such as Voltage and Chuck Size, always get different fields.

To keep the values of different attributes apart, each value is stored together with the name of its attribute. The panel still sends one request for each attribute, but it sends that request to the shared field of the attribute and keeps only the values that start with the attribute name. A [graph coloring](https://en.wikipedia.org/wiki/Graph_coloring) problem decides the groups, and a short function solves it, as the accordions show together with the panel code.

{{< accordion >}}
- title: "How to Build the Groups of Shared Fields"
  content: |
    Building the groups takes four steps:

    1. **List the attributes of each page.** Take the attributes that the panel of a page can show, using the lists that your merchandising team keeps if there are any. We had none, so we took the 20 most common attributes of each page in the first three levels and skipped those with more than 100 values.
    2. **Mark the attributes that meet.** Two attributes meet if they appear in the lists of pages on the same path, from the top of the tree down to a product, and attributes that meet must not share a field, because a request on a field must count the values of only one attribute of that page.
    3. **Give each attribute a field number.** In graph coloring terms, every attribute is a point, every pair that meets is joined by a line, and the field numbers are colors that two joined points must not share. The following function colors the attributes greedily: it takes next the attribute whose neighbors already use the most different fields, and it gives that attribute the lowest field that none of its neighbors uses.
    4. **Store the values with the name.** Write each value as the attribute name, a vertical bar, and the value, in a list under the field of that attribute, and create a keyword index for each field.

    ```python
    from collections import defaultdict
    from itertools import combinations, count


    def assign_fields(paths: list[set[str]]) -> dict[str, int]:
        """paths holds, for every category path, the attributes that its pages list."""
        neighbors: dict[str, set[str]] = defaultdict(set)
        for names in paths:
            for name in names:
                neighbors[name]
            for first, second in combinations(names, 2):
                neighbors[first].add(second)
                neighbors[second].add(first)

        field_of: dict[str, int] = {}

        def fields_around(name: str) -> set[int]:
            return {field_of[other] for other in neighbors[name] if other in field_of}

        while len(field_of) < len(neighbors):
            name = max(
                (name for name in neighbors if name not in field_of),
                key=lambda name: (len(fields_around(name)), len(neighbors[name])),
            )
            taken = fields_around(name)
            field_of[name] = next(field for field in count() if field not in taken)
        return field_of
    ```
{{< /accordion >}}

{{< accordion >}}
- title: "How to Build the Panel from Shared Fields"
  content: |
    The shared field also holds the values of other attributes, because a product can carry an attribute that another page lists, so the limit must be high enough to return every value of the field on the page, and the application drops the values that do not start with the attribute name. The function below sends the requests in parallel, as the panel of the attribute fields does, and when a shopper selects a value, the filter matches the shared field of the selected attribute against the value written with its name.

    ```python
    async def shared_panel(
        page: models.Filter,
        attributes: list[str],
        field_of: dict[str, int],
        limit: int = 100_000,
    ) -> dict[str, list[tuple[str, int]]]:
        responses = await asyncio.gather(
            *(
                async_client.facet(
                    collection_name="products",
                    key=f"facet_{field_of[attribute]:02d}",
                    facet_filter=page,
                    limit=limit,
                )
                for attribute in attributes
            )
        )
        panel = {}
        for attribute, response in zip(attributes, responses):
            prefix = field_name(attribute) + "|"
            panel[attribute] = [
                (hit.value.removeprefix(prefix), hit.count)
                for hit in response.hits
                if hit.value.startswith(prefix)
            ]
        return panel
    ```
{{< /accordion >}}

On our catalog, the 407 attributes that panels show fit into 70 fields, which is close to the lowest number that any grouping could reach, because the longest list of attributes on one path sets a lower bound. The panel was as fast as with attribute fields, showed the same counts, and stayed close under load, and the memory chart above shows the saving: the indexes of the shared fields cost a fraction of what one field per attribute would cost for the same 407 attributes.

Shared fields also have costs, which you should weigh against the memory that they save:

- Each product writes more values into indexes, so loading and rebuilding take longer, as the section on new attributes showed.
- The groups depend on the attribute lists of your pages, so a change in a list can force a new group, which is why you should keep the assignment in one place in your code.
- A new attribute takes the lowest field that none of the attributes that appear with it uses, and the update must merge its value into the list that the field already holds.

Use attribute fields as long as the attributes of your panels fit in the memory budget, and move to shared fields when they do not.

## How to Add Facets to Vector Search Results

So far, every page had a clear definition, such as a category, where a filter selects the products and a facet request counts them, but a page of search results has no such definition, because it contains whatever the query finds. You can describe such a page in two ways: you can count the results that you fetched, which describes exactly what the shopper can scroll through, or you can find the category that the best matches belong to and facet that category, which describes the neighborhood of the query with the speed and accuracy of a category page. The right choice depends on which of these two promises your panel has to keep, and we call the approaches Count, Two-step, and Direct:

1. **Count.** Search for the top 100, 500, or 1,000 products, return only the panel fields in the payload, and count the values in your application.
2. **Two-step.** Search for the top 10 products, take their most common category, and then send the per-attribute facet requests for that category.
3. **Direct.** When your application already knows the category, for example because the shopper searched from a category page, send the facet requests for that category directly, without any search.

{{< accordion >}}
- title: "How to Build the Panel of a Search Page"
  content: |
    Count needs no extra index. It asks for the panel fields in the payload of the top results and counts them:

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
{{< /accordion >}}

In our tests, Count came closer to the true percentages as it used more results, but the improvement was slow while the time grew with every extra result. Two-step stayed much closer to the true counts than Count at every size, and its time fell between the small and the large Count searches, whereas Direct was the fastest and the closest, although it is the best case because it needs the category in advance. We scored accuracy against the counts over the 10,000 nearest products of each query, in two ways: by the gap between the share of products that each value covers in the panel and in the true counts, averaged over all values, and by how many of the three most common values of each attribute the panel shows correctly.

{{< chart id="facet-panel/search-page-time" caption="Client time in milliseconds of each approach to building the panel of a search page, with the median and the 95th percentile as two bars for each approach. The bars for Direct and Two-step come from the attribute fields." >}}

{{< chart id="facet-panel/search-page-accuracy" caption="Gap in percentage points between the percentage of products that each value covers in each approach and in the true counts, with the average and the 95th percentile of the gap for each approach." caption2="Percent of the true top three values of each attribute that each approach shows, with the average and the 5th percentile for each approach." >}}

Direct and Two-step gave the same accuracy on shared fields as on attribute fields, at a median time within a few milliseconds, so the choice of layout does not change the choice of approach. One query in our test returned no category in its top 10, which means that a production version of Two-step needs a fallback for that case, such as Count with the top 100 results.

Our true counts describe a broad neighborhood of the query, and a category is a good stand-in for it, which favors Two-step. A shopper, however, sees only the first results, and a panel that counts exactly those results makes a different promise: it describes what is on the screen and follows every change in the ranking. Count keeps that promise for the results that it fetches, and because it needs no category field, no extra index, and no second request, it is also the simplest approach to run. You should therefore choose Two-step when your results map to your category tree and the panel should describe the whole neighborhood of the query, and Count, with as many results as your latency allows, when the panel must describe exactly the results that the shopper sees or when you cannot index a category field.

## Put It into Your Pipeline

The rules lead to the following changes, in the order in which we would make them:

1. Index the category field and one field per attribute that a panel shows, and send one facet request per attribute in parallel, with `limit` set to the number of values you display.
2. Escape attribute names into valid field names with a reversible function, so that two attributes never share a field by accident.
3. Leave `exact` off for the panel, and compare approximate and exact counts on a sample of your own pages once.
4. Estimate the memory of your indexes from two measured batches of indexes, and index only the attributes that panels show.
5. If the panels of your catalog need more attributes than your budget allows, list the attributes of each page, let attributes that never appear together share a field, store each value with the name of its attribute, and set `limit` high enough for every value of the field on the page.
6. Add new attributes with `set_payload` and never with `overwrite_payload`. For a shared field that already holds other values, merge the new value into the list, and for a new field, create its index in the same job.
7. Estimate capacity from the processor time of one panel on your own cluster, measured over all the requests of the panel.
8. For search pages, use Two-step when the panel should describe the neighborhood of the query, with Count over the top 100 results as a fallback for queries whose top 10 has no category, and use Count with more results when the panel must describe exactly what the shopper sees.

Our catalog is public and has real attributes, but we tested a single node and a single dataset, so the exact numbers will differ on your data while the shape of the results should hold. Run the [benchmark code](https://github.com/qdrant-labs/facets-benchmark) on your own catalog before you commit to a layout. The [payload documentation](/documentation/manage-data/payload/) covers facet requests and payload updates in detail, and the [indexing documentation](/documentation/manage-data/indexing/) explains how payload indexes are built and stored.
