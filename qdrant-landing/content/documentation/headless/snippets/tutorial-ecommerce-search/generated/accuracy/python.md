```python
# Inputs: client, query_vector, and COLLECTION, SHOPPER_LOCATION, TOP_K, EXACT,
# and make_eligibility_filter() from the Step 2 snippet.
approximate = (
    await client.query_points(
        collection_name=COLLECTION,
        query=query_vector,
        query_filter=make_eligibility_filter(SHOPPER_LOCATION),
        limit=TOP_K,
    )
).points
exact_top = (
    await client.query_points(
        collection_name=COLLECTION,
        query=query_vector,
        query_filter=make_eligibility_filter(SHOPPER_LOCATION),
        search_params=EXACT,
        limit=TOP_K,
    )
).points
shared_ids = {point.id for point in approximate} & {point.id for point in exact_top}
print(f"Recall@{TOP_K} against exact search under the same filter: {len(shared_ids) / TOP_K:.2f}")
```
