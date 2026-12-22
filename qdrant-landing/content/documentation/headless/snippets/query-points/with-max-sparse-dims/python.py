from qdrant_client import QdrantClient, models

client = QdrantClient(url="http://localhost:6333")  # @hide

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
