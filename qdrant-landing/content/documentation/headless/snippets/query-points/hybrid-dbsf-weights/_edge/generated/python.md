```python
from qdrant_edge import Fusion, Prefetch, Query, QueryRequest

results = edge_shard.query(QueryRequest(
    prefetches=[
        # 2+ prefetches here
    ],
    query=Fusion.Dbsf(weights=[0.7, 0.3]),
    limit=10,
))
```
