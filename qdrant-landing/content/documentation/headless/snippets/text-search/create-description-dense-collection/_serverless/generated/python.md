```python
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import DenseVectorConfig, Distance

client.create_collection(
    collection_name="books",
    dense_vectors={
        "description-dense": DenseVectorConfig(size=384, distance=Distance.COSINE)
    },
)
```
