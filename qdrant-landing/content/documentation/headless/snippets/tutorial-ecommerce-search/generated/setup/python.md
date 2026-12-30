```python
import csv
import os
import sys
from io import StringIO
from math import asin, cos, radians, sin, sqrt
from uuid import uuid4

import httpx
from fastembed import TextEmbedding
from qdrant_client import QdrantClient, models

if "--cloud" in sys.argv:
    client = QdrantClient(
        url=os.environ["QDRANT_URL"],
        api_key=os.environ["QDRANT_API_KEY"],
    )
else:
    client = QdrantClient(url="http://127.0.0.1:6333")

collection = f"desks_{uuid4().hex}"
revision = "3b74dcf4ba29ab8ff3e6a50b5b09fc627cb882b5"
base = f"https://raw.githubusercontent.com/wayfair/WANDS/{revision}/dataset"

def rows(name: str):
    response = httpx.get(f"{base}/{name}.csv", timeout=120)
    response.raise_for_status()
    return csv.DictReader(StringIO(response.text), delimiter="\t")

# WANDS query 418 is "writing desk".
grades = {"Exact": 2, "Partial": 1, "Irrelevant": 0}
labels = {
    int(row["product_id"]): grades[row["label"]]
    for row in rows("label") if row["query_id"] == "418"
}
shopper = models.GeoPoint(lat=52.2297, lon=21.0122)
locations = [
    (52.233, 21.020), (52.238, 21.035), (52.247, 20.985), (52.258, 21.096),
    (52.312, 21.043), (52.126, 21.034), (52.409, 21.014), (52.227, 20.909),
]
ids, texts, payloads = [], [], []
for row in rows("product"):
    pid = int(row["product_id"])
    if pid not in labels:
        continue
    ids.append(pid)
    texts.append(row["product_name"] + ". " + row["product_description"])
    offer = {
        "name": row["product_name"],
        "in_stock": pid % 7 != 0,
        "free_returns": pid % 3 == 0,
    }
    if pid % 37 != 0:
        lat, lon = locations[pid % len(locations)]
        offer["pickup_location"] = {"lat": lat, "lon": lon}
    payloads.append(offer)

encoder = TextEmbedding("BAAI/bge-small-en-v1.5", threads=2)
client.create_collection(
    collection,
    vectors_config=models.VectorParams(
        size=encoder.embedding_size,
        distance=models.Distance.COSINE,
    ),
)
client.create_payload_index(collection, "in_stock", models.PayloadSchemaType.BOOL)
client.create_payload_index(collection, "pickup_location", models.PayloadSchemaType.GEO)
client.create_payload_index(collection, "free_returns", models.PayloadSchemaType.BOOL)
client.upload_collection(
    collection, ids=ids, payload=payloads, wait=True,
    vectors=(v.tolist() for v in encoder.passage_embed(texts, batch_size=32)),
)
print("Collection:", collection)
print("Uploaded:", client.count(collection).count)

def embed_query(text: str) -> list[float]:
    return next(iter(encoder.query_embed(text))).tolist()

def show(
    stage: str,
    hits: list[models.ScoredPoint],
    filters: models.Filter | None = None,
) -> None:
    print(f"\n{stage}")
    if filters is not None:
        count = client.count(collection, count_filter=filters).count
        print("Eligible offers:", count)
    print("Rank  Score  Distance  Stock  Free returns  Product")
    for rank, hit in enumerate(hits, 1):
        offer = hit.payload or {}
        distance = "n/a"
        if location := offer.get("pickup_location"):
            # Great-circle distance for display only.
            lat = radians(location["lat"])
            origin = radians(shopper.lat)
            delta = radians(location["lon"] - shopper.lon)
            a = sin((lat - origin) / 2) ** 2 + cos(origin) * cos(lat) * sin(delta / 2) ** 2
            distance = f"{12_742 * asin(sqrt(a)):.2f} km"
        stock = "yes" if offer["in_stock"] else "no"
        returns = "yes" if offer["free_returns"] else "no"
        print(f"{rank:>4}  {hit.score:.3f}  {distance:>8}  {stock:>5}  {returns:>12}  {offer['name']}")
```
