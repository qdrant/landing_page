```python
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client.query_points(
    collection_name="{collection_name}",
    prefetch=models.Prefetch(
        query=models.TextQuery(text="time travel"),
        using="title",
        limit=100,
    ),
    query=[0.01, 0.45, 0.67],  # <-- dense vector
    using="dense",
    limit=10,
)
```
