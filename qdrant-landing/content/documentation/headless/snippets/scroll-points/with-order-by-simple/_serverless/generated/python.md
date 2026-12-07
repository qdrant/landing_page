```python
from qdrant_client.serverless import QdrantServerless

client.scroll(
    collection_name="{collection_name}",
    limit=15,
    order_by="timestamp",
)
```
