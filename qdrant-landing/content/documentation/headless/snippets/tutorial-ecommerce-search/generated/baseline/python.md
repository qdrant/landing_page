```python
# Embed the query with the same model as the catalog.
query_text = "writing desk"
query_vector = embed_query(query_text)

baseline = client.query_points(
    collection_name=collection,
    query=query_vector,
    limit=5,
).points
show(f"Similarity only: {query_text}", baseline)
```
