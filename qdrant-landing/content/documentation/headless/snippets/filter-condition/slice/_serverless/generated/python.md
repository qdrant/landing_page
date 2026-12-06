```python
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client.scroll(
    collection_name="{collection_name}",
    scroll_filter=models.Filter(
        must=[
            models.SliceCondition(slice=models.Slice(index=3, total=8)),
        ],
    ),
)
```
