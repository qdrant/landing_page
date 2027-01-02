```python
from qdrant_client import QdrantClient, models

client.update_collection(
    collection_name="{collection_name}",
    hnsw_config=models.HnswConfigDiff(indexing_algorithm=models.IndexingAlgorithm.HNSW),
)
```
