```python
# Keep the full ranking for NDCG.
reference = client.query_points(
    collection_name=collection,
    query=query_vector,
    query_filter=eligible,
    search_params=models.SearchParams(exact=True),
    limit=len(ids),
).points
retrieved = client.query_points(
    collection_name=collection,
    query=query_vector,
    query_filter=eligible,
    limit=5,
).points
expected = {hit.id for hit in reference[:5]}
actual = {hit.id for hit in retrieved}
print("Recall@5:", len(expected & actual) / 5)
```
