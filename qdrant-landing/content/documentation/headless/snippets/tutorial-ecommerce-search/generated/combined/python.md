```python
scale_m = 5_000
distance = models.GeoDistance(
    geo_distance=models.GeoDistanceParams(
        origin=shopper, to="pickup_location",
    )
)
params = models.DecayParamsExpression(
    x=distance,
    target=0,
    scale=scale_m,  # Distance in meters
    midpoint=0.5,  # Half the bonus at this distance
)
decay = models.GaussDecayExpression(gauss_decay=params)

def with_proximity(weight: float) -> models.FormulaQuery:
    proximity = models.MultExpression(mult=[weight, decay])
    score = models.SumExpression(
        sum=["$score", bonus, proximity],
    )
    return models.FormulaQuery(formula=score)

proximity_weight = 0.06
combined = with_proximity(proximity_weight)
ranked = rank_offers(combined)
show("Free returns and proximity", ranked)
```
