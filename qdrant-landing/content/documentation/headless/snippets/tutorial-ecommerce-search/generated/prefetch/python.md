```python
area = models.GeoRadius(
    center=shopper,
    radius=15_000,
)
eligible = offer_filter(area)

def rank_offers(
    formula: models.FormulaQuery,
    candidates: int = 25,
):
    prefetch = models.Prefetch(
        query=query_vector,
        filter=eligible,
        limit=candidates,  # Offers to rescore
    )
    return client.query_points(
        collection_name=collection,
        prefetch=prefetch,
        query=formula,
        limit=5,  # Results to return
    ).points

show("Free returns bonus", rank_offers(returns_only), eligible)
```
