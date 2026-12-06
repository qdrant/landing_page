from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.scroll(
    collection_name="{collection_name}",
    scroll_filter=models.Filter(
        must=[
            models.FieldCondition(
                key="diet[].food", match=models.MatchValue(value="meat")
            ),
            models.FieldCondition(
                key="diet[].likes", match=models.MatchValue(value=True)
            ),
        ],
    ),
)
