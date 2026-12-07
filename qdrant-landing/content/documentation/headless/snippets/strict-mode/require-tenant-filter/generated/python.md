```python
from qdrant_client import QdrantClient, models

client.create_collection(
    collection_name="{collection_name}",
    strict_mode_config=models.StrictModeConfig(enabled=True, require_tenant_filter=True),
)
```
