```python
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless
from qdrant_client.context_headers import headers

with headers({"openrouter-api-key": "<YOUR_OPENROUTER_API_KEY>"}):
    client.query_points(
        collection_name="{collection_name}",
        query=models.Document(
            text="How to bake cookies?",
            model="openrouter/mistralai/mistral-embed-2312",
        )
    )
```
