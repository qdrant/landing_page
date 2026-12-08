```python
from qdrant_client.serverless import QdrantServerless

client.delete_payload(
    collection_name="{collection_name}",
    keys=["color", "price"],
    points=[0, 3, 100],
)
```
