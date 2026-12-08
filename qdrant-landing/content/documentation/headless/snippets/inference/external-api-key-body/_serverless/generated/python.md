```python
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client.upsert(
    collection_name="{collection_name}",
    points=[
        models.PointStruct(
            id=1,
            vector=models.Document(
                text="Recipe for baking chocolate chip cookies",
                model="openai/text-embedding-3-large",
                options={
                    "openai-api-key": "<your_openai_api_key>"
                }
            )
        )
    ]
)
```
