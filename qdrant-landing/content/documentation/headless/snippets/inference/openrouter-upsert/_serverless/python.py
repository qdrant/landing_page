from qdrant_client import models
from qdrant_client.serverless import QdrantServerless
from qdrant_client.context_headers import headers

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

with headers({"openrouter-api-key": "<YOUR_OPENROUTER_API_KEY>"}):
    client.upsert(
        collection_name="{collection_name}",
        points=[
            models.PointStruct(
                id=1,
                vector=models.Document(
                    text="Recipe for baking chocolate chip cookies",
                    model="openrouter/mistralai/mistral-embed-2312",
                )
            )
        ]
    )
