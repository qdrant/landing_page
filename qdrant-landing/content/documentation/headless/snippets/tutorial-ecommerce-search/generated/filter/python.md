```python
from qdrant_client import models

# Inputs: client (an AsyncQdrantClient) and query_vector (the embedded query).
COLLECTION = "wands_pickup"
SHOPPER_LOCATION = models.GeoPoint(lat=52.2297, lon=21.0122)
MAX_DISTANCE_M = 15_000.0
TOP_K = 5
EXACT = models.SearchParams(exact=True)
CANDIDATE_LIMIT = (await client.count(COLLECTION)).count

def make_eligibility_filter(origin: models.GeoPoint) -> models.Filter:
    return models.Filter(
        must=[
            models.FieldCondition(
                key="in_stock", match=models.MatchValue(value=True)
            ),
            models.FieldCondition(
                key="pickup_location",
                geo_radius=models.GeoRadius(center=origin, radius=MAX_DISTANCE_M),
            ),
        ]
    )

eligibility_filter = make_eligibility_filter(SHOPPER_LOCATION)
filtered = (
    await client.query_points(
        collection_name=COLLECTION,
        query=query_vector,
        query_filter=eligibility_filter,
        search_params=EXACT,
        limit=CANDIDATE_LIMIT,
        with_payload=True,
    )
).points
for point in filtered[:TOP_K]:
    print(f"{point.score:.3f}  {(point.payload or {})['product_name']}")
print(f"Eligible candidates: {len(filtered)} of {CANDIDATE_LIMIT}")
```
