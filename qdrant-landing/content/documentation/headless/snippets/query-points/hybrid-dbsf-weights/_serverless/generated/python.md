```python
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client.query_points(
    collection_name="{collection_name}",
    prefetch=[
        # 2+ prefetches here
    ],
    query=models.DbsfQuery(dbsf=models.Dbsf(weights=[0.7, 0.3])),
    limit=10,
)
```
