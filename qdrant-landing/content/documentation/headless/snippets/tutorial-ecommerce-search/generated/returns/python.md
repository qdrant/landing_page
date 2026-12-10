```python
from qdrant_client import models

# Inputs: client and query_vector, plus COLLECTION, SHOPPER_LOCATION, TOP_K, EXACT,
# CANDIDATE_LIMIT, and make_eligibility_filter() from the Step 2 snippet.
RETURNS_WEIGHT = 0.08
returns_condition = models.FieldCondition(
    key="free_returns", match=models.MatchValue(value=True)
)
returns_bonus = models.MultExpression(mult=[RETURNS_WEIGHT, returns_condition])

returns_boost = (
    await client.query_points(
        collection_name=COLLECTION,
        prefetch=models.Prefetch(
            query=query_vector,
            filter=make_eligibility_filter(SHOPPER_LOCATION),
            params=EXACT,
            limit=CANDIDATE_LIMIT,
        ),
        query=models.FormulaQuery(
            formula=models.SumExpression(sum=["$score", returns_bonus])
        ),
        limit=TOP_K,
        with_payload=True,
    )
).points
for point in returns_boost:
    print(f"{point.score:.3f}  {(point.payload or {})['product_name']}")
```
