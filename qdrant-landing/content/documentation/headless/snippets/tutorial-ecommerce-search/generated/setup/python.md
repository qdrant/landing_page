```python
from qdrant_client import models

# Inputs: client, ids, vectors (a NumPy array), and payloads (a list of dicts).
await client.create_collection(
    "wands_pickup",
    vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE),
)
for field, schema in [
    ("in_stock", models.PayloadSchemaType.BOOL),
    ("free_returns", models.PayloadSchemaType.BOOL),
    ("pickup_location", models.PayloadSchemaType.GEO),
]:
    await client.create_payload_index("wands_pickup", field, schema)

client.upload_collection(
    "wands_pickup", vectors=vectors, ids=ids, payload=payloads, wait=True
)
```
