# mypy: disable-error-code="call-arg"
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import (
    DenseVectorConfig,
    Distance,
    FloatIndex,
    KeywordIndex,
    PrecisionTier,
    SparseVectorConfig,
)

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.create_collection(
    "products",
    dense_vectors={
        "dense": DenseVectorConfig(
            size=1536,
            distance=Distance.COSINE,
            precision_tier=PrecisionTier.MEDIUM,
        )
    },
    sparse_vectors={"bm25": SparseVectorConfig(use_idf=True)},
    payload_indexes={
        "category": KeywordIndex(),
        "price": FloatIndex(),
    },
)
