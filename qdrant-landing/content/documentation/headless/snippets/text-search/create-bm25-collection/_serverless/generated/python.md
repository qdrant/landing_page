```python
from qdrant_client.serverless import QdrantServerless
from qdrant_client.serverless.models import SparseVectorConfig

client.create_collection(
    collection_name="books",
    sparse_vectors={"title-bm25": SparseVectorConfig(use_idf=True)},
)
```
