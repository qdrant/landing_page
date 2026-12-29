```python
# Word positions start at 1. Python's range excludes its stop value.
required = {
    "borrowing procedure": range(1, 19),
    "transport instructions": range(19, 36),
}

# Chunks returned for the offsite question under the same 48-word budget.
retrieved = {
    "Fixed-size chunks": [(1, 12), (85, 96), (61, 72), (13, 24)],
    "Paragraph chunks": [(1, 18), (19, 35), (36, 41)],
}

for strategy, chunks in retrieved.items():
    covered = {word for start, end in chunks for word in range(start, end + 1)}
    missing = [
        label for label, positions in required.items()
        if not covered.issuperset(positions)
    ]
    if missing:
        print(f"{strategy}: missing {', '.join(missing)}")
    else:
        print(f"{strategy}: found all required passages")
```
