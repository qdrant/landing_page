```python
area = models.GeoRadius(
    center=shopper,
    radius=5_000,  # Meters from the shopper
)

def offer_filter(area: models.GeoRadius) -> models.Filter:
    nearby = models.FieldCondition(
        key="pickup_location", geo_radius=area,
    )
    stock = models.FieldCondition(
        key="in_stock",
        match=models.MatchValue(value=True),
    )
    # Both conditions must match the same offer.
    return models.Filter(
        must=[
            nearby,
            stock,
        ],
    )

filtered = client.query_points(
    collection_name=collection,
    query=query_vector,
    query_filter=offer_filter(area),
    limit=5,
).points
show("Filtered offers", filtered, offer_filter(area))
```
