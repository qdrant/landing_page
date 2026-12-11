---
section: feature-grid
weight: 30
header:
  kicker: Similarity search
  title: Run Similarity Search in the Metric Your Model Expects
  description: Qdrant supports cosine similarity, dot product, Euclidean distance, and Manhattan distance for dense vectors, set per collection.
items:
  - title: Get cosine similarity search with normalization built in.
    text: Qdrant normalizes each vector on write and computes cosine in two steps, which gives a higher search speed.
    icon: layers
  - title: Cut off weak matches.
    text: Set score_threshold to exclude every result with a score worse than the value you give.
    icon: puzzle
  - title: Search in batches.
    text: Send many queries in one request; n batched searches return the same results as n single searches.
    icon: shield-check
columns: 3
appearance: cards
marker: icon
---
