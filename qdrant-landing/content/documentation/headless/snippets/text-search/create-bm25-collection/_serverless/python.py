# mypy: disable-error-code="call-arg"
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import SparseVectorConfig

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.create_collection(
    collection_name="books",
    sparse_vectors={"title-bm25": SparseVectorConfig(use_idf=True)},
)
