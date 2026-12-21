from qdrant_client import QdrantClient, models

client = QdrantClient(url="http://localhost:6333")  # @hide

client.query_batch_points(
    collection_name="{collection_name}",
    requests=[
        models.QueryRequest(query=[0.2, 0.1, 0.9, 0.7], limit=3),
        models.QueryRequest(query=99999, limit=3),
    ],
    on_error=models.BatchErrorMode.QUERY,  # <-- "fail_query"
)
