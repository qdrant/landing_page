```python
from qdrant_client import models

# Inputs: client (an AsyncQdrantClient), ids, vectors (a NumPy array of embeddings),
# and payloads (one dict per product).
COLLECTION = "wands_pickup"
await client.create_collection(
    collection_name=COLLECTION,
    vectors_config=models.VectorParams(
        size=vectors.shape[1], distance=models.Distance.COSINE
    ),
)
for field, schema in [
    ("in_stock", models.PayloadSchemaType.BOOL),
    ("free_returns", models.PayloadSchemaType.BOOL),
    ("pickup_location", models.PayloadSchemaType.GEO),
]:
    await client.create_payload_index(
        COLLECTION, field, field_schema=schema, wait=True
    )

client.upload_collection(
    collection_name=COLLECTION,
    ids=ids,
    vectors=vectors,
    payload=payloads,
    batch_size=256,
    wait=True,
)
```
