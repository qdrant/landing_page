from qdrant_client.serverless import QdrantServerless

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.retrieve(
    collection_name="{collection_name}",
    ids=[0, 3, 100],
)
