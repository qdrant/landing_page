```python
query_vector = (
    assetfeed_client.embeddings.create(
        model="assetfeed/assetfeed-embed-v1",
        input="What is Qdrant?",
        encoding_format="float",
        extra_body={"input_type": "query"},
    )
    .data[0]
    .embedding
)

hits = client.query_points(
    collection_name="{collection_name}",
    query=query_vector,
    limit=3,
).points
```
