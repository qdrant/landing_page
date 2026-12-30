```python
for weight in (proximity_weight, 0.15):
    formula = with_proximity(weight)

    # Score all eligible offers in this sample catalog.
    reference_top5 = rank_offers(
        formula, candidates=len(ids),
    )
    reference_ids = {hit.id for hit in reference_top5}

    # Count how many of those five each shortlist keeps.
    print("Proximity weight:", weight)
    for limit in (25, 15, 10, 5):
        results = rank_offers(formula, candidates=limit)
        result_ids = {hit.id for hit in results}
        overlap = len(reference_ids & result_ids)
        print(limit, "candidates:", overlap, "of 5")
```
