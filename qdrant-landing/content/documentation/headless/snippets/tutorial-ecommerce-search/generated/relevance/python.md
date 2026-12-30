```python
from math import log2

def dcg(values: list[int]) -> float:
    # Give higher ranks more credit.
    return sum(
        (2**grade - 1) / log2(rank + 1)
        for rank, grade in enumerate(values, 1)
    )

# WANDS labels are specific to the original query.
if query_text == "writing desk":
    grades_in_stock = [labels[int(hit.id)] for hit in reference]
    ideal = sorted(grades_in_stock, reverse=True)[:5]
    for name, hits in [("Filtered", reference[:5]), ("Boosted", ranked)]:
        scores = [labels[int(hit.id)] for hit in hits]
        print(name, "NDCG@5:", dcg(scores) / dcg(ideal))
else:
    print("NDCG skipped: no ratings for this query.")
```
