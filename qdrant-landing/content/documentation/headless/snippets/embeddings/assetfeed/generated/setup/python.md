```python
import os

import requests
from openai import OpenAI
from qdrant_client import QdrantClient, models

assetfeed_client = OpenAI(
    api_key=os.environ["ASSETFEED_API_KEY"],
    base_url="https://api.assetfeed.com/api/v1/models",
)
client = QdrantClient(url="http://localhost:6333")

client.create_collection(
    collection_name="{collection_name}",
    vectors_config=models.VectorParams(size=1024, distance=models.Distance.COSINE),
)
```
