```python
from qdrant_client import models
from qdrant_client.serverless import QdrantServerless

# Note: the tokenizer option is not supported by FastEmbed
client.query_points(
    collection_name="books",
    query=models.Document(text="村上春樹", model="qdrant/bm25", options={"tokenizer": "multilingual"}),
    using="author-bm25",
    limit=10,
    with_payload=True,
)
```
