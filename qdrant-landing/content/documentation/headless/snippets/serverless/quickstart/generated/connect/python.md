```python
from qdrant_client.models import Document, Fusion, FusionQuery, PointStruct, Prefetch, TextQuery
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import (
    DenseVectorConfig,
    Distance,
    Language,
    StopwordsSet,
    TextIndex,
    TextScoringParams,
    TextScoringType,
    TokenizerType,
)

client = QdrantServerless(
    url="https://serverless.<region>.cloud.qdrant.io",
    api_key="<your-api-key>",
)
```
