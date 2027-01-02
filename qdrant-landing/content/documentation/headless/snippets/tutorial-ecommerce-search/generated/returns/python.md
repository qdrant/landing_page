```python
returns_weight = 0.08
free_returns = models.FieldCondition(
    key="free_returns",
    match=models.MatchValue(value=True),
)
# The condition contributes 1 for a match and 0 otherwise.
bonus = models.MultExpression(
    mult=[returns_weight, free_returns],
)
returns_only = models.FormulaQuery(
    formula=models.SumExpression(sum=["$score", bonus])
)
```
