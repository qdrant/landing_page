```python
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import DenseVectorConfig, Distance

client.create_collection(
    collection_name="{collection_name}",
    dense_vectors=DenseVectorConfig(
        size=128,
        distance=Distance.COSINE,
        multivector=True,
    ),
)
```
