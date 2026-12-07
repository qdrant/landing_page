```python
ESCI_POP_WEIGHT = 0.10
ESCI_GEO_WEIGHT = 0.05
ESCI_CANDIDATES = 500
esci_proximity = make_proximity(SHOPPER_LOCATION)

plain = (
    await client.query_points(
        collection_name=ESCI_COLLECTION,
        query=esci_query_vector,
        query_filter=esci_filter,
        limit=ESCI_CANDIDATES,
    )
).points
similarity = {p.id: p.score for p in plain}
boosted = (
    await client.query_points(
        collection_name=ESCI_COLLECTION,
        prefetch=models.Prefetch(
            query=esci_query_vector, filter=esci_filter, limit=ESCI_CANDIDATES
        ),
        query=models.FormulaQuery(
            formula=models.SumExpression(
                sum=[
                    "$score",
                    models.MultExpression(mult=[ESCI_POP_WEIGHT, "pop_norm"]),
                    models.MultExpression(mult=[ESCI_GEO_WEIGHT, esci_proximity]),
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
    pop_bonus = ESCI_POP_WEIGHT * payload["pop_norm"]
    geo_bonus = ESCI_GEO_WEIGHT * math.exp(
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
