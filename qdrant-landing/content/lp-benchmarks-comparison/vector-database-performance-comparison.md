---
section: feature-grid
weight: 40
header:
  kicker: Vector database performance comparison
  title: Read Latency and Throughput Separately
  description: A vector database performance comparison needs two numbers, because one user waiting and many users at once are different loads.
items:
  - title: Latency for the user who waits.
    text: Single-threaded runs show the response time one user feels, including p95.
    icon: layers
  - title: Throughput for traffic at scale.
    text: Parallel runs show requests per second under load.
    icon: chart-bar
  - title: Tune per query.
    text: Raise hnsw_ef for higher recall or lower it for speed, and record both numbers at each setting.
    icon: binary
columns: 3
appearance: cards
marker: icon
---
