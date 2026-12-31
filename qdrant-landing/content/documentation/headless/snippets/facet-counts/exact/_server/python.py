from qdrant_client import QdrantClient

client = QdrantClient(url="http://localhost:6333")  # @hide

client.facet(
    collection_name="{collection_name}",
    key="size",
    exact=True,
)
