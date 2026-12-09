```python
# Assumes the earlier cells defined: client, AMAZON_COLLECTION, amazon_query_vector,
# amazon_filter, make_proximity(), distance_m(), SHOPPER_LOCATION, DISTANCE_SCALE_M, and TOP_K.
AMAZON_POP_WEIGHT = 0.10
AMAZON_GEO_WEIGHT = 0.05
AMAZON_CANDIDATES = 500
amazon_proximity = make_proximity(SHOPPER_LOCATION)

plain = (
    await client.query_points(
        collection_name=AMAZON_COLLECTION,
        query=amazon_query_vector,
        query_filter=amazon_filter,
        limit=AMAZON_CANDIDATES,
    )
).points
similarity = {p.id: p.score for p in plain}
boosted = (
    await client.query_points(
        collection_name=AMAZON_COLLECTION,
        prefetch=models.Prefetch(
            query=amazon_query_vector, filter=amazon_filter, limit=AMAZON_CANDIDATES
        ),
        query=models.FormulaQuery(
            formula=models.SumExpression(
                sum=[
                    "$score",
                    models.MultExpression(mult=[AMAZON_POP_WEIGHT, "pop_norm"]),
                    models.MultExpression(mult=[AMAZON_GEO_WEIGHT, amazon_proximity]),
                ]
            )
        ),
        limit=TOP_K,
        with_payload=True,
    )
).points

plain_rank = {p.id: rank for rank, p in enumerate(plain, start=1)}
rows = []
for point in boosted:
    payload = point.payload or {}
    distance = distance_m(SHOPPER_LOCATION, payload["pickup_location"])
    pop_bonus = AMAZON_POP_WEIGHT * payload["pop_norm"]
    geo_bonus = AMAZON_GEO_WEIGHT * math.exp(
        math.log(0.5) * (distance / DISTANCE_SCALE_M) ** 2
    )
    assert math.isclose(
        similarity[point.id] + pop_bonus + geo_bonus, point.score, abs_tol=2e-5
    )
    rows.append(
        {
            "title": str(payload["title"])[:55],
            "similarity": similarity[point.id],
            "popularity_bonus": pop_bonus,
            "proximity_bonus": geo_bonus,
            "final_score": point.score,
            "rank_before": plain_rank[point.id],
        }
    )
print(pd.DataFrame(rows).round(4))
```
