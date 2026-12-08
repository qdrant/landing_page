from qdrant_client import models
from qdrant_client.serverless import QdrantServerless
from qdrant_client.context_headers import headers

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

with headers({"openai-api-key": "<YOUR_OPENAI_API_KEY>"}):
    client.query_points(
        collection_name="{collection_name}",
        query=models.Document(
            text="How to bake cookies?",
            model="openai/text-embedding-3-small",
        ),
        using="large",
        limit=10,
        prefetch=models.Prefetch(
            query=models.Document(
                text="How to bake cookies?",
                model="openai/text-embedding-3-small",
                options={"mrl": 64},
            ),
            using="small",
            limit=1000,
        )
    )
