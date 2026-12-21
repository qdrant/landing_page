```python
AMAZON_QUERY = "waterproof hiking jacket for men"
amazon_query_vector = next(iter(amazon_encoder.query_embed(AMAZON_QUERY))).tolist()

FAR_AWAY = models.GeoPoint(lat=50.0647, lon=19.9450)
rows = []
for label, origin, radius in [
    ("Warsaw center, 2 km", SHOPPER_LOCATION, 2_000.0),
    ("Warsaw center, 15 km", SHOPPER_LOCATION, 15_000.0),
    ("Warsaw center, 60 km", SHOPPER_LOCATION, 60_000.0),
    ("Krakow, 15 km", FAR_AWAY, 15_000.0),
]:
    in_circle = models.Filter(
        must=[
            models.FieldCondition(
                key="in_stock", match=models.MatchValue(value=True)
            ),
            models.FieldCondition(
                key="pickup_location",
                geo_radius=models.GeoRadius(center=origin, radius=radius),
            ),
        ]
    )
    count = (
        await client.count(AMAZON_COLLECTION, count_filter=in_circle, exact=True)
    ).count
    rows.append({"filter": label, "eligible_products": count})
print(pd.DataFrame(rows))

amazon_filter = make_eligibility_filter(SHOPPER_LOCATION)
approximate = (
    await client.query_points(
        collection_name=AMAZON_COLLECTION,
        query=amazon_query_vector,
        query_filter=amazon_filter,
        limit=10,
        with_payload=True,
    )
).points
exact = (
    await client.query_points(
        collection_name=AMAZON_COLLECTION,
        query=amazon_query_vector,
        query_filter=amazon_filter,
        search_params=EXACT,
        limit=10,
    )
).points
overlap = len({p.id for p in approximate} & {p.id for p in exact})
print(f"Filtered HNSW vs exact top-10 overlap: {overlap}/10")
print(
    pd.DataFrame(
        {
            "title": [
                str((p.payload or {})["title"])[:70] for p in approximate[:5]
            ],
            "similarity": [p.score for p in approximate[:5]],
            "pop_norm": [(p.payload or {})["pop_norm"] for p in approximate[:5]],
            "distance_km": [
                distance_m(SHOPPER_LOCATION, (p.payload or {})["pickup_location"])
                / 1000
                for p in approximate[:5]
            ],
        }
    ).round(4)
)
```
