from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.query_points(
    collection_name="books",
    query=models.TextQuery(
        text=models.TextQueryInput(
            query="time travel",
            scoring=models.Bm25Scoring(
                bm25=models.Bm25Params(k=1.5, b=0.5),
            ),
        ),
    ),
    using="title",
    limit=10,
    with_payload=True,
)
