```python
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

sampled = client.query_points(
    collection_name="{collection_name}",
    query=models.SampleQuery(sample=models.Sample.RANDOM)
)
```
