```python
import pandas as pd
from qdrant_client import models

# Inputs: client, amazon_query_vector (the embedded query), and SHOPPER_LOCATION,
# make_eligibility_filter(), and make_proximity() from the Step 1 and 2 snippets.
AMAZON_COLLECTION = "amazon_pickup"
AMAZON_POP_WEIGHT = 0.10
AMAZON_GEO_WEIGHT = 0.05
AMAZON_CANDIDATES = 500
amazon_filter = make_eligibility_filter(SHOPPER_LOCATION)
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
    pop_bonus = AMAZON_POP_WEIGHT * payload["pop_norm"]
    proximity_bonus = point.score - similarity[point.id] - pop_bonus
    rows.append(
        {
            "title": str(payload["title"])[:55],
            "similarity": similarity[point.id],
            "popularity_bonus": pop_bonus,
            "proximity_bonus": proximity_bonus,
            "final_score": point.score,
            "rank_before": plain_rank[point.id],
        }
    )
print(pd.DataFrame(rows).round(4))
```
