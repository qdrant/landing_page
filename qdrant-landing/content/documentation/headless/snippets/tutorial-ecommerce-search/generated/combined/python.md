```python
from qdrant_client import models

# Inputs: client and query_vector, plus COLLECTION, SHOPPER_LOCATION, TOP_K, EXACT,
# CANDIDATE_LIMIT, and make_eligibility_filter() from the Step 1 snippet.
RETURNS_WEIGHT = 0.08
GEO_WEIGHT = 0.15
DISTANCE_SCALE_M = 5_000.0

returns_condition = models.FieldCondition(
    key="free_returns", match=models.MatchValue(value=True)
)

def make_proximity(origin: models.GeoPoint) -> models.GaussDecayExpression:
    return models.GaussDecayExpression(
        gauss_decay=models.DecayParamsExpression(
            x=models.GeoDistance(
                geo_distance=models.GeoDistanceParams(
                    origin=origin, to="pickup_location"
                )
            ),
            target=0.0,
            scale=DISTANCE_SCALE_M,
            midpoint=0.5,
        )
    )

async def rank_products(
    origin: models.GeoPoint = SHOPPER_LOCATION,
    returns_weight: float = RETURNS_WEIGHT,
    geo_weight: float = GEO_WEIGHT,
    candidate_limit: int = CANDIDATE_LIMIT,
    limit: int = TOP_K,
) -> list[models.ScoredPoint]:
    response = await client.query_points(
        collection_name=COLLECTION,
        prefetch=models.Prefetch(
            query=query_vector,
            filter=make_eligibility_filter(origin),
            params=EXACT,
            limit=candidate_limit,
        ),
        query=models.FormulaQuery(
            formula=models.SumExpression(
                sum=[
                    "$score",
                    models.MultExpression(mult=[returns_weight, returns_condition]),
                    models.MultExpression(
                        mult=[geo_weight, make_proximity(origin)]
                    ),
                ]
            )
        ),
        limit=limit,
        with_payload=True,
    )
    return response.points

combined = await rank_products()
for point in combined:
    print(f"{point.score:.3f}  {(point.payload or {})['product_name']}")
```
