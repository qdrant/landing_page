from qdrant_client import QdrantClient, models

client = QdrantClient(url="http://localhost:6333")  # @hide

client.update_collection(
    collection_name="{collection_name}",
    rescoring_strategy=models.RescoringStrategyOneOf.AUTO,
)
