```python
documents = [
    "Qdrant is a vector search engine.",
    "AssetFeed embeddings turn text into dense vectors.",
]

response = assetfeed_client.embeddings.create(
    model="assetfeed/assetfeed-embed-v1",
    input=documents,
    encoding_format="float",
    extra_body={"input_type": "document"},
)

client.upsert(
    collection_name="{collection_name}",
    points=[
        models.PointStruct(
            id=item.index,
            vector=item.embedding,
            payload={"text": documents[item.index]},
        )
        for item in response.data
    ],
)
```
