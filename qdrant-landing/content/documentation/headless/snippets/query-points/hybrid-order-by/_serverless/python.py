from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.query_points(
    collection_name="{collection_name}",
    prefetch=models.Prefetch(
        query=[0.01, 0.45, 0.67],  # <-- dense vector
        filter=models.Filter(
            must=models.FieldCondition(
                key="price",
                range=models.Range(gte=10, lte=80),
            ),
        ),
        limit=100,  # <-- candidates that compete for the top spots
    ),
    query=models.OrderByQuery(
        order_by=models.OrderBy(key="price", direction=models.Direction.ASC)
    ),
    limit=10,
    with_payload=True,
)
