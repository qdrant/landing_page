```python
from qdrant_client import QdrantClient, models

client.update_collection(
    collection_name="{collection_name}",
    rescoring_strategy=models.RescoringStrategyOneOf.AUTO,
)
```
