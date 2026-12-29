from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.query_points(
    collection_name="{collection_name}",
    query=models.SparseVector(
        indices=[1, 3, 5, 7, 9, 11, 13, 15],
        values=[0.1, 0.9, 0.3, 0.7, 0.2, 0.8, 0.4, 0.6],
    ),
    using="text",
    search_params=models.SearchParams(max_sparse_dims=4),
    limit=10,
)
