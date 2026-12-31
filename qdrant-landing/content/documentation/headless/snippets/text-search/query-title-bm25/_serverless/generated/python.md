```python
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client.query_points(
    collection_name="books",
    query=models.TextQuery(text="time travel"),
    using="title",
    limit=10,
    with_payload=True,
)
```
