```python
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import DenseVectorConfig, Distance

client.create_collection(
    collection_name="{collection_name}",
    dense_vectors={
        "image": DenseVectorConfig(size=4, distance=Distance.DOT),
        "text": DenseVectorConfig(size=8, distance=Distance.COSINE),
    },
)
```
