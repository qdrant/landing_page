```python
def within_radius(radius: int) -> models.FieldCondition:
    return models.FieldCondition(
        key="pickup_location",
        geo_radius=models.GeoRadius(center=shopper, radius=radius),
    )

nearby = within_radius(
    radius=5_000,  # Meters from the shopper
)
stock = models.FieldCondition(
    key="in_stock",
    match=models.MatchValue(value=True),
)
# Both conditions must match the same offer.
requirements = models.Filter(
    must=[
        nearby,
        stock,
    ],
)

filtered = client.query_points(
    collection_name=collection,
    query=query_vector,
    query_filter=requirements,
    limit=5,
).points
show("Filtered offers", filtered, requirements)
```
