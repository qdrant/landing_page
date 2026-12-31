```python
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import (
    DenseVectorConfig,
    Distance,
    KeywordIndex,
    TextIndex,
    TextScoringParams,
    TextScoringType,
    TokenizerType,
)

client.create_collection(
    collection_name="books",
    dense_vectors={
        "description-dense": DenseVectorConfig(size=384, distance=Distance.COSINE)
    },
    payload_indexes={
        "title": TextIndex(
            tokenizer=TokenizerType.WORD,
            phrase_matching=True,
            scoring=TextScoringParams(type=TextScoringType.BM25),
        ),
        "author": KeywordIndex(),
    },
)
```
