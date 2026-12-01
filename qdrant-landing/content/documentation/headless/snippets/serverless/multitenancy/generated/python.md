```python
from qdrant_client.models import Document
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import DenseVectorConfig, Distance

tenant_id = "acme"

client.create_collection(
    f"tenant-{tenant_id}",
    dense_vectors=DenseVectorConfig(size=384, distance=Distance.COSINE),
)

results = client.query_points(
    f"tenant-{tenant_id}",
    query=Document(text="quarterly report", model="sentence-transformers/all-minilm-l6-v2"),
    limit=10,
).points
```
