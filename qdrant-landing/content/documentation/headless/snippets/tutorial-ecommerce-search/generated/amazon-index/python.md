```python
# Inputs: client, amazon_vectors (a NumPy array of 384-dimensional vectors), and
# amazon_payloads (one dict per vector).
import asyncio
from qdrant_client import models

AMAZON_COLLECTION = "amazon_pickup"
if await client.collection_exists(AMAZON_COLLECTION):
    await client.delete_collection(AMAZON_COLLECTION)
await client.create_collection(
    collection_name=AMAZON_COLLECTION,
    vectors_config=models.VectorParams(
        size=amazon_vectors.shape[1], distance=models.Distance.COSINE
    ),
)
for field, schema in [
    ("in_stock", models.PayloadSchemaType.BOOL),
    ("pickup_location", models.PayloadSchemaType.GEO),
]:
    await client.create_payload_index(
        AMAZON_COLLECTION, field, field_schema=schema, wait=True
    )

BATCH = 1000
for start in range(0, len(amazon_payloads), BATCH):
    stop = start + BATCH
    await client.upsert(
        collection_name=AMAZON_COLLECTION,
        points=models.Batch(
            ids=list(range(start, min(stop, len(amazon_payloads)))),
            vectors=amazon_vectors[start:stop].tolist(),
            payloads=amazon_payloads[start:stop],
        ),
        wait=True,
    )
while (
    await client.get_collection(AMAZON_COLLECTION)
).status != models.CollectionStatus.GREEN:
    await asyncio.sleep(1)
info = await client.get_collection(AMAZON_COLLECTION)
print(
    f"Indexed {info.points_count} points; indexed payload fields: {sorted(info.payload_schema)}"
)
```
