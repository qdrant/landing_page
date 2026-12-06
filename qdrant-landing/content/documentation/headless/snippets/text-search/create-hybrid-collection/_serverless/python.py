from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import (
    DenseVectorConfig,
    Distance,
    TextIndex,
    TextScoringParams,
    TextScoringType,
    TokenizerType,
)

client = QdrantServerless(url="https://serverless.<region>.cloud.qdrant.io", api_key="<your-api-key>")  # @hide

client.create_collection(
    collection_name="books",
    dense_vectors={
        "description-dense": DenseVectorConfig(size=384, distance=Distance.COSINE)
    },
    payload_indexes={
        "title": TextIndex(
            tokenizer=TokenizerType.WORD,
            scoring=TextScoringParams(type=TextScoringType.BM25),
        ),
    },
)
