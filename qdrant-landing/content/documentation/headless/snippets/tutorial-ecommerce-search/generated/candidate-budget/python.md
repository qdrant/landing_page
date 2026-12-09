```python
# Inputs: rank_products() from the Step 2 snippet and CANDIDATE_LIMIT from Step 1.
def title(point: models.ScoredPoint) -> str:
    return str((point.payload or {})["product_name"])

narrow = await rank_products(candidate_limit=3, limit=3)
wide = await rank_products(candidate_limit=CANDIDATE_LIMIT, limit=3)
for rank, (small, large) in enumerate(zip(narrow, wide, strict=True), start=1):
    print(f"{rank}. prefetch 3: {title(small)} | prefetch {CANDIDATE_LIMIT}: {title(large)}")
omitted = [title(p) for p in wide if p.id not in {candidate.id for candidate in narrow}]
print("Promoted products the narrow retrieval missed:", omitted)
if not omitted:
    print("Both candidate budgets returned the same top results for this request.")
```
