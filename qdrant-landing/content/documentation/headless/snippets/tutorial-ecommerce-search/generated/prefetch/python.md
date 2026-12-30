```python
# Compare boosts on the same set of in-stock offers within 15 km.
eligible = models.Filter(
    must=[within_radius(15_000), stock],
)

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
