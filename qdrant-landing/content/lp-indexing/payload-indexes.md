---
section: feature-grid
weight: 30
header:
  kicker: Payload indexes
  title: Index Your Metadata Next to Your Vectors
  description: Qdrant combines its vector index with payload indexes on the fields you filter on, so the vector index reads payload values during the search.
items:
  - title: Get filter-aware links.
    text: When Qdrant builds the HNSW graph, it adds extra edges for fields that already have payload indexes, which keeps filtered search accurate and fast.
    icon: funnel
  - title: Pick an index type per field.
    text: Index keyword, integer, float, datetime, geo, and full-text fields, with a stemmer for your language on text.
    icon: layers
  - title: Index sparse vectors too.
    text: Sparse vectors get their own inverted index, built in the same optimization process as the dense index.
    icon: puzzle
columns: 3
appearance: cards
marker: icon
---
