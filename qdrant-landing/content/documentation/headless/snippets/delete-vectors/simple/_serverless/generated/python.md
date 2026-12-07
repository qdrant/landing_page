```python
from qdrant_client.serverless import QdrantServerless

client.delete_vectors(
    collection_name="{collection_name}",
    points=[0, 3, 100],
    vectors=["text", "image"],
)
```
