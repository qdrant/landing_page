from qdrant_client import models
from qdrant_client.serverless import QdrantServerless
from qdrant_client.context_headers import headers

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

with headers({"openai-api-key": "<YOUR_OPENAI_API_KEY>"}):
    client.upsert(
        collection_name="{collection_name}",
        points=[
            models.PointStruct(
                id=1,
                vector={
                    "large": models.Document(
                        text="Recipe for baking chocolate chip cookies",
                        model="openai/text-embedding-3-small",
                    ),
                    "small": models.Document(
                        text="Recipe for baking chocolate chip cookies",
                        model="openai/text-embedding-3-small",
                        options={"mrl": 64},
                    )
                },
            )
        ],
    )
