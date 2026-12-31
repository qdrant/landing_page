from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import (
    DenseVectorConfig,
    Distance,
    SparseVectorConfig,
)

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.create_collection(
    collection_name="{collection_name}",
    dense_vectors={
        "image": DenseVectorConfig(size=4, distance=Distance.DOT),
        "text": DenseVectorConfig(size=5, distance=Distance.COSINE),
    },
    sparse_vectors={
        "text-sparse": SparseVectorConfig(),
    },
)
