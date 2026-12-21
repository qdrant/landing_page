---
title: "Build a Fast Facet Panel for Large Catalogs"
short_description: "Store product attributes so that facet counts stay fast on the largest category pages, even with thousands of attributes, and build the same panel for search results."
description: "Use Qdrant facet requests to build the filter panel of a product page. Compare three ways to store attributes, and measure speed, load, updates, and memory on a catalog of 427,000 products."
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
  - shared payload fields
  - large product catalog
---

# Build a Fast Facet Panel for Large Catalogs

A shopper opens the Industrial & Scientific department of your marketplace, and the left side of the page lists the brands, materials, and voltages found in that department, each with the number of products behind it. That list is a facet panel, and Qdrant produces its counts with a [facet request](/documentation/manage-data/payload/#facet-counts). On a small page the request is cheap, but a department of a large catalog can hold hundreds of thousands of products, and every product carries its own attributes, so the way you store those attributes decides whether the panel appears instantly or after several seconds. The problem grows with the catalog in a second way, because every category has its own attributes, and a catalog with thousands of attribute names cannot give each of them an index without paying for it in memory.

This guide gives four rules for a facet panel that grows with its catalog. Each section states one rule or one check, explains why it holds in general, and then shows how it played out in our tests on a public catalog of 427,000 products. The code and the construction details sit in accordions, and you can open them when you implement.

The four rules are:

- **Store:** Make every facet request count a single attribute, by giving each attribute that appears in a panel its own indexed payload field and sending one small request per attribute, in parallel. (Jump to: [Choose a Storage Layout](#choose-a-storage-layout), [Check Approximate Counts](#check-approximate-counts), [Plan Capacity](#plan-capacity), [Add a New Attribute](#add-a-new-attribute).)
- **Budget:** Treat every index as a cost that grows with the number of indexes, index only the attributes that panels show, and estimate the cost from a small measurement on your own data. (Jump to: [Budget Memory](#budget-memory).)
- **Scale:** When the panels need more attributes than your budget allows, let attributes that never appear on the same page share a field, and keep the one-request-per-attribute pattern. (Jump to: [Share Fields Across Attributes](#share-fields-across-attributes).)
- **Search:** For a page of search results, find the category of the best matches and facet that category, unless the panel has to describe exactly the results that the shopper sees, in which case count those results in your application. (Jump to: [Build a Search Page Panel](#build-a-search-page-panel).)

Between these rules, the guide checks that the choices hold up on accuracy, under load, and when the catalog changes.

{{< accordion >}}
- title: "How We Tested"
  content: |
    We used the Industrial and Scientific category of the [Amazon Reviews 2023 dataset](https://amazon-reviews-2023.github.io/) from the McAuley Lab, which has 427,564 products, 2,811 distinct attribute names, and a category tree with three levels. Everything ran on a single-node Qdrant Cloud cluster v1.20.2, with 32GB of RAM and 8vCPUs. Each measurement ran once without being recorded, to warm the cluster, and then several times, and we report the median unless we say otherwise. We read the time that Qdrant reports for each request as the server time, and we measured the full round trip as the client time. The pages in our tests range from about 100 products to the whole department tree: the top-level page holds about 390,000 products, the four mid-level pages that we used hold between about 9,000 and 44,000, and the smallest pages hold between about 100 and 2,500. Three choices in this setup affect how you should read the comparisons, so the following paragraphs explain them before we move on to the search pages.

    The first choice concerns the tag list. Its facet request counts every name and value pair of a page, so we set the `limit` of that request to the number of distinct pairs on the page, which means that no count was cut off. On the page that we used for the load test, that was about 106,000 pairs. We chose this limit so that the tag list returned the same panel as the other layouts, since a smaller limit would have returned fewer pairs and could have dropped values that the panel needs.

    The second choice concerns how we measured load. A panel of the attribute fields or the shared fields sends several requests at once, and the shopper waits only for the slowest one, so we report that time as the server time of the panel. The cost to the cluster is the work of all the requests together, and no single request reports it. For the processor time in the load test we therefore read the total processor seconds of the Qdrant container from the metrics that Qdrant Cloud exposes for the node, before and after each run, and divided the difference by the number of panels that the run completed.

    The third choice concerns the shared fields. They need, for every page, a list of the attributes that its panel can show, and our catalog has no such list. We therefore took the 20 most common attributes of each page of the first three levels, skipping those with more than 100 values, and we treated those lists as the panels of the catalog. If your merchandising team keeps its own lists, use them instead.

    For the part about search pages, we took 2,000 product titles as shopper queries and removed those products from the catalog. We embedded the remaining products with `ibm-granite/granite-embedding-125m-english`, and we compared each approach to building the panel with counts taken over the 10,000 nearest products of each query.

    The [benchmark repository](https://github.com/qdrant-labs/facets-benchmark) contains all the code and the raw results.
{{< /accordion >}}

## Count Values with a Facet Request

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

- A facet request returns only 10 values unless you set `limit`, so a panel that silently cuts off its values looks correct on small pages and wrong on large ones, and you should set the limit to the number of values that you want to show.
- The counts are approximate unless you set `exact=True`, and a later section checks whether exactness matters for a panel.

## Choose a Storage Layout

A facet request does work in proportion to the number of values that it has to count, so the best storage layout is the one in which each request counts the values of one attribute and nothing else. A catalog offers three natural layouts, and they differ in how much each request has to count:

1. **Tag list.** Keep every attribute of a product as a tag in a single list, such as `"Brand=Acme"` and `"Material=Steel"`, so that one facet request counts every name and value pair of the page at once, and your application groups the pairs by attribute name.
2. **Attribute fields.** Give each attribute its own payload field, such as `attr_Brand` and `attr_Material`, so that the panel sends one small facet request for each attribute that it shows, and the requests run in parallel.
3. **Shared fields.** Give a group of attributes one field, and write each value together with the name of its attribute, such as `"attr_Brand|Acme"`, so that the panel still sends one request for each attribute, while attributes that never appear on the same page can use the same field. A later section explains how to choose the groups.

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

The tag list looks simpler, since it needs one index and one request, but each of its requests counts every tag of every product on the page, including the many that the panel never shows. In our tests this made the tag list the slowest layout on every page, including the smallest ones, and the gap to the other two layouts widened as the pages grew. The attribute fields and the shared fields were equally fast, so the choice between them depends on cost, which the following sections measure.

{{< chart id="facet-panel/page-size" caption="Server time of a facet panel, in milliseconds on a logarithmic axis, for pages from about 100 to about 390,000 products, with one line for the tag list, one for the attribute fields, and one for the shared fields." >}}

The ranking did not depend on the number of attributes in the panel, and it also held after a shopper had selected filters and only a few products were left, because the tag list still had to count every tag of those products.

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

## Check Approximate Counts

A facet request counts approximately by default, and an exact count costs more, so the useful question is whether shoppers ever see a difference. Approximate counts are the right default for a panel as long as they show the same numbers as the exact mode on your catalog, and you can check that offline on a sample of your own pages and keep `exact=True` for places where a shopper or a report needs a guaranteed number.

In our tests the approximate counts matched the exact counts on every value that we compared, for all three layouts and on pages from every level of the category tree. The exact mode also cost more for the attribute fields and the shared fields on every page, and for the tag list on the larger pages, where it did not finish within our time limit on the largest page. The one exception was the tag list on the smallest pages, where the exact count was faster than the approximate one.

{{< chart id="facet-panel/approximate-vs-exact" caption="Server time in milliseconds of a facet panel with approximate and with exact counts at three page levels, for the tag list. The exact count on the largest page has no bar because it reached the time limit." caption2="Server time in milliseconds of a facet panel with approximate and with exact counts at three page levels, for the attribute fields." caption3="Server time in milliseconds of a facet panel with approximate and with exact counts at three page levels, for the shared fields." >}}

## Plan Capacity

A panel that is fast for one shopper can still fail on a busy day, because every page view sends its requests to the same cluster, and the number of panels that a node can serve at once is set by the processor time that one panel uses, summed over all of its requests. This is why you should measure that total on your own cluster and not the latency of a single request, since the shopper waits only for the slowest request of a layout that sends several, while the node pays for all of them.

In our tests we raised the number of shoppers who loaded the same page at the same time. The tag list stopped producing more panels early, after which every additional shopper only waited longer, while the two field layouts kept serving more shoppers with a processor cost per panel that was a small fraction of the tag list's. The shared fields stayed close to the attribute fields on every measure.

{{< chart id="facet-panel/shoppers" caption="Panels completed per second, wait time of the slowest 5% of shoppers, and processor time per panel, each on a logarithmic axis, for 1 to 32 shoppers who load the same page at the same time, with one line for each layout." >}}

The size of the gap depends on the catalog and on the limit that you give the tag list request, which is why a ratio from our test should not replace a measurement on your data. The "How We Tested" accordion at the top of this guide explains how we measured the processor time and which limit the tag list used.

You can turn the processor time per panel into a capacity plan for your own traffic. Estimate how many panels per second you expect at your busiest moment, and measure the processor seconds that one panel uses on your cluster. Every core of a node supplies one second of processor time per second, so the share of the node that your panels need is:

$$
\text{node load} = \frac{\text{panels per second at peak} \times \text{CPU seconds per panel}}{\text{number of cores}}
$$

A load below 1 means that the node can serve the traffic, and you should keep it well below 1, because a node that runs out of processor time starts to throttle requests. In our test, the peak traffic that used about half of an 8-core node with either field layout was several times more than the same node could supply with the tag list.

## Add a New Attribute

Catalogs change, and a merchandising team will eventually ask for a new attribute in the panel, such as a certification or a connector type. Whatever the layout, adding an attribute costs one write for each product that gets a value, because Qdrant rewrites the payload of a point on every update, so the layout decides only what else you have to do: whether the new field needs an index, whether the write has to merge with values that are already there, and what a full rebuild costs.

Two rules keep the update safe. First, use `set_payload` and never `overwrite_payload`, since `set_payload` merges the new fields into the existing payload while `overwrite_payload` replaces the whole payload and erases every other attribute of the product. Second, with shared fields, read the current values of the shared field before you write, because another attribute may already hold values in it and `set_payload` replaces the whole value of a key. The following accordion shows both updates.

{{< accordion >}}
- title: "How to Write a New Attribute"
  content: |
    The first function adds an attribute to the attribute fields. It groups the products by their new value to keep the number of calls low, and it creates the keyword index that the new field needs:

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

    The second function adds an attribute to a shared field. It reads the current list of the field for the changed products and writes the merged list, so that the values of the other attributes survive. A production update pays for that read, which our timing below does not include:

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

In our test on one department, the three layouts needed about the same time to write the new data, because the write is dominated by Qdrant rewriting the payloads and not by the amount of data that you send. The attribute fields needed one extra step, a keyword index for the new field, while the shared fields needed none, since the new attribute received a field that already had an index. A new shared field, with its index, is needed only when every existing field is taken by an attribute that appears together with the new one.

{{< chart id="facet-panel/new-attribute-steps" caption="Server time in seconds of each step of adding one attribute to a page of about 44,000 products, with one bar for each layout. A layout without a bar for the index step did not need that step." >}}

Rebuilding the whole collection is where the layouts differ, and the shared fields were clearly the slowest, because each product writes values into many indexes instead of the few that the attribute fields needed for the panel we tested. The comparison favors the attribute fields, since the shared fields cover every attribute that any page shows and the attribute fields would need an index for each of those to do the same.

While the write ran, the existing panels stayed fast in both field layouts, and the panel of the new attribute answered quickly from its own field, while the tag list needed far longer to count the same values.

{{< chart id="facet-panel/panel-during-change" caption="Median server time of one panel, in milliseconds on a logarithmic axis, before, during, and after the new attribute is written, with one line for each layout." >}}

## Budget Memory

Every attribute field needs an index, and an index costs memory and build time, so the number of indexes that you can afford sets the number of attributes that a panel can use. The cost of each further index is roughly constant, which makes the total grow in a nearly straight line with the number of indexes, and it follows that you should index only the attributes that panels show and leave the rest in the payload for the product page.

In our tests, memory and build time grew steadily as we added indexes up to a thousand, and the single index of the tag list cost about as much as the first few attribute indexes. The indexes on shared fields cost the same as attribute indexes, one for one, so the saving of shared fields comes from needing fewer indexes and not from cheaper ones.

{{< chart id="facet-panel/index-cost" caption="Memory added in gigabytes and build time in minutes, for 1 to 1,000 indexes, with one line for the attribute fields, one line for the shared fields that stops at the 70 fields that our catalog needs, and a single point for the tag list at one index." >}}

To budget your own catalog, create the indexes of your panel attributes on a copy of your data in two batches of ten, and read the memory that Qdrant allocated after each batch from the telemetry of your node. The growth of the second batch, divided by ten, is the cost $c$ of one further index, and the memory that you need for $n$ indexed attributes is about:

$$
M_{10} + (n - 10) \times c
$$

Here $M_{10}$ is the memory added by the first batch. The cost per index depends on how many products carry the attribute, so use both common and rare attributes in the batches.

## Share Fields Across Attributes

A field needs an index, but an attribute does not need a field of its own, so the budget above is not a hard limit on the number of attributes. Attributes that never appear on the same page can share one field, because a request on that field counts the values of one attribute at a time when no page holds values of two attributes that share it. Most attributes of a large catalog qualify, since the attributes of a drill have little to do with the attributes of a cleaning brush, and the number of indexes then follows the longest list of attributes that one page can show and not the size of the catalog.

To keep the values of different attributes apart, each value is stored together with the name of its attribute. The panel keeps its structure, with one request for each attribute, but the request goes to the shared field of that attribute, and the application keeps only the values that start with the name of the attribute. The groups come from a [graph coloring](https://en.wikipedia.org/wiki/Graph_coloring) problem that a short function solves, and the accordions show the steps and the panel code.

{{< accordion >}}
- title: "How to Build the Groups of Shared Fields"
  content: |
    Building the groups takes four steps:

    1. **List the attributes of each page.** Take the attributes that the panel of a page can show. If your merchandising team keeps such lists, use them. We had none, so we took the 20 most common attributes of each page of the first three levels, skipping those with more than 100 values.
    2. **Mark the attributes that meet.** Two attributes meet if they appear in the lists of pages on the same path from the top of the tree down to a product. Attributes that meet must not share a field, because a request on a field should count the values of one attribute of that page.
    3. **Give each attribute a field number.** In graph coloring terms, every attribute is a point, every pair that meets is joined by a line, and the field numbers are colors that two joined points must not share. The following function colors the attributes greedily. It always takes next the attribute whose neighbors already use the most different fields, and it gives that attribute the lowest field that none of its neighbors uses.
    4. **Store the values with the name.** Write each value as the name of its attribute, a vertical bar, and the value, in a list under the field of that attribute, and create a keyword index for each field.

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
    The field also holds the values of other attributes, because a product can carry an attribute that another page lists, so the limit has to be high enough to hold every value of the field on the page, and the application drops what does not start with the name. The function below sends the requests in parallel, as the panel of the attribute fields does. Selecting a value works the same way, with a match on the shared field of the clicked attribute and the value written with its name.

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

On our catalog, the 407 attributes that panels show fit into 70 fields, which is close to the lowest number that any grouping could reach, since the longest list of attributes on one path sets a lower bound. The panel was as fast as with attribute fields and showed the same counts, and under load it stayed close as well, so the memory chart above shows the saving: the indexes that the shared fields need cost a fraction of the indexes that one field per attribute would need for the same 407 attributes.

Shared fields have costs that you should weigh against the memory that they save:

- Each product writes more values into indexes, so loading and rebuilding take longer, as the section on new attributes showed.
- The groups depend on the lists of attributes of your pages, so a change in a list can force a new group, and you should keep the assignment in one place in your code.
- A new attribute takes the lowest field that none of the attributes that appear with it uses, and an update must merge its value into the list that the field already holds.

Choose attribute fields while the attributes of your panels fit comfortably in the memory budget, and move to shared fields when they do not.

## Build a Search Page Panel

Everything so far assumed a page with a clear definition, such as a category, where a filter selects the products and a facet request counts them. A page of search results has no such definition, since it consists of whatever the query happens to find, so you have two ways to describe it: count the results that you fetched, or find the category that the best matches belong to and facet that category. The first describes exactly what the shopper can scroll through, and the second describes the neighborhood of the query with the speed and accuracy of a category page, so the right choice depends on which of those promises your panel has to keep. We call the approaches Count, Two-step, and Direct:

1. **Count.** Search for the top 100, 500, or 1,000 products, return only the panel fields in the payload, and count the values in your application.
2. **Two-step.** Search for the top 10 products, take their most common category, and then send the per-attribute facet requests for that category.
3. **Direct.** When your application already knows the category, for example because the shopper searched from a category page, send the facet requests for it directly, without any search.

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

In our tests, Count came closer to the true percentages as it used more results, but the improvement was slow, while the time kept growing with every extra result. Two-step stayed much closer to the true counts than Count at every size, at a time between the small and the large Count searches, and Direct, which is the best case because it needs the category in advance, was the fastest and closest. We scored accuracy against the counts over the 10,000 nearest products of each query, in two ways: the gap between the share of products that each value covers in the panel and in the true counts, averaged over all values, and the number of the three most common values of each attribute that the panel shows correctly.

{{< chart id="facet-panel/search-page-time" caption="Client time in milliseconds of each approach to building the panel of a search page, with the median and the 95th percentile as two bars for each approach. The bars for Direct and Two-step come from the attribute fields." >}}

{{< chart id="facet-panel/search-page-accuracy" caption="Gap in percentage points between the percentage of products that each value covers in each approach and in the true counts, with the average and the 95th percentile of the gap for each approach." caption2="Percent of the true top three values of each attribute that each approach shows, with the average and the 5th percentile for each approach." >}}

The shared fields gave the same accuracy as the attribute fields for Direct and Two-step, at a median time within a few milliseconds, so the choice of layout does not change the choice of approach. One query in our test returned no category in its top 10, so a production version of Two-step needs a fallback for that case, such as Count with the top 100 results.

The true counts that we used describe a broad neighborhood of the query, and a category is a good stand-in for it, which favors Two-step. A shopper, however, sees only the first results, and a panel that counts exactly those results makes a different promise: it describes what is on the screen and follows every change in the ranking. Count keeps that promise for the results that it fetches, and it needs no category field, no extra index, and no second request, which makes it the simplest approach to run. Choose Two-step when your results map to your category tree and the panel should describe the whole neighborhood of the query, and choose Count, with as many results as your latency allows, when the panel must describe exactly the results that the shopper sees or when you cannot index a category field.

## Put It into Your Pipeline

The rules lead to the following changes, listed in the order in which we would make them:

1. Index the category field and one field per attribute that a panel shows, and send one facet request per attribute in parallel, with `limit` set to the number of values you display.
2. Escape attribute names into valid field names with a reversible function, so that two attributes never share a field by accident.
3. Leave `exact` off for the panel, and compare approximate and exact counts on a sample of your own pages once.
4. Estimate the memory of your indexes from two measured batches of indexes, and index only the attributes that panels show.
5. If the panels of your catalog need more attributes than that budget allows, list the attributes of each page, let attributes that never meet share a field, store each value with the name of its attribute, and set `limit` high enough for every value of the field on the page.
6. Add new attributes with `set_payload` and never with `overwrite_payload`, merge the value into a shared field that already holds other values, and create the index for a new field in the same job.
7. Estimate capacity from the processor time of one panel on your own cluster, measured over all the requests of the panel.
8. For search pages, use Two-step when the panel should describe the neighborhood of the query, keep Count with the top 100 results as a fallback for queries whose top 10 has no category, and use Count with more results when the panel must describe exactly what the shopper sees.

Our catalog is a public one, with real attributes but a single node and a single dataset, so the exact numbers will differ on your data, while the shape of the results should hold. Run the [benchmark code](https://github.com/qdrant-labs/facets-benchmark) on your own catalog before you commit to a layout. The [payload documentation](/documentation/manage-data/payload/) covers facet requests and payload updates in detail, and the [indexing documentation](/documentation/manage-data/indexing/) explains how payload indexes are built and stored.
