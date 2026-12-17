---
# The ANN benchmarks' three results (content/page-sections/benchmarks/featured.md), in place of the old page's
# figures from an earlier run.
section: feature-grid
weight: 20
header:
  title: "Qdrant Is Designed to Deliver the Fastest and Most Accurate Results at the Lowest Cost"
  description: "Five engines on one server, across four public datasets of 1M to 10M vectors."
  action: { label: See the benchmarks, href: /benchmarks/ }
columns: 3
appearance: cards
marker: none
items:
- { title: Most requests per second at 0.95 precision on all four datasets, text: "710 to 1,502 requests per second with 100 parallel clients, 1.1 to 1.6x the next engine." }
- { title: Lowest single-client latency on two of four datasets, text: "Mean latency at precision 0.95 or higher: 1.64 ms on dbpedia-openai-1M and 5.36 ms on gist-960, the lowest of the five." }
- { title: "10M vectors indexed in 11 minutes, against 5.1 hours for Elasticsearch", text: "Upload and indexing time for the fastest configuration that reaches precision 0.95." }
---
