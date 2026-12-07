# mypy: disable-error-code="call-arg"
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import DenseVectorConfig, Distance

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.create_collection(
    collection_name="{collection_name}",
    dense_vectors=DenseVectorConfig(
        size=128,
        distance=Distance.COSINE,
        multivector=True,
    ),
)
