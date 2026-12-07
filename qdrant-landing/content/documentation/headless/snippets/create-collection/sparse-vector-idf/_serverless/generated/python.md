```python
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import SparseVectorConfig

client.create_collection(
    collection_name="{collection_name}",
    sparse_vectors={
        "text": SparseVectorConfig(use_idf=True),
    },
)
```
