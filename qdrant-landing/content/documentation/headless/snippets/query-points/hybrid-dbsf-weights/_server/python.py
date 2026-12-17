from qdrant_client import QdrantClient, models

client = QdrantClient(url="http://localhost:6333")  # @hide

client.query_points(
    collection_name="{collection_name}",
    prefetch=[
        # 2+ prefetches here
    ],
    query=models.DbsfQuery(dbsf=models.Dbsf(weights=[0.7, 0.3])),
    limit=10,
)
