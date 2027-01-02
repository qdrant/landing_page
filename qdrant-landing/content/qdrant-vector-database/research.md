---
# The retrieval research Qdrant ships, a figure for each (ported by hand from the kit's *InAction visuals).
section: feature-tabs
weight: 70
layout: top
autoplay: 14000
header:
  title: Research-Forward Innovation Ships Fast
  description: Qdrant moves new search research into the engine release by release, its own methods and published ones alike. A published method can reach Qdrant within weeks of its announcement.
  action: { label: Read the Technical Articles, href: /articles/ }
  layout: action-top
# The section's own figure, for an item without one (the kit's: the second item's).
visual: { name: research-in-action, figure: gridstore }
items:
  - id: filterable-hnsw
    tag: Qdrant's Own HNSW
    title: A Graph Built for Filtered Search
    text: Qdrant developed filterable HNSW, its own adaptation of the HNSW graph, and published it in 2019, five years before the ACORN paper on filtered graph search. At index time, it adds extra links between points that share a value in an indexed payload field, so a filtered query keeps a connected path to its nearest matches.
    link: { label: Read the Filterable HNSW Article, href: /articles/filterable-hnsw/ }
    # The kit shows a three.js scene here (FilterableHnsw3D); the canvas diagram of a filtered route stands in for it.
    visual: { name: diagram, diagram: filtered-route, width: 552, aspect: "4 / 3" }
  - id: gridstore
    tag: Custom Key-Value Store
    title: Gridstore Keeps Writes Fast as Data Changes
    text: Qdrant built Gridstore, its own key-value store, for its internal IDs, which are always sequential integers. Gridstore keeps values in fixed-size blocks and tracks the free ones with a bitmask, so an update or delete frees a block for the next value. Payloads and sparse vectors take updates with no compaction pass to wait on.
    link: { label: Read the Gridstore Article, href: /articles/gridstore-key-value-storage/ }
    visual: { name: research-in-action, figure: gridstore }
  - id: quantization
    tag: 4x to 32x Compression
    title: TurboQuant Compresses float32 Vectors up to 32x
    text: "Qdrant's TurboQuant extends a rotation-based method from Google Research to production embeddings: it rotates each vector, then rounds it to the bits you pick. At 4 bits it compresses vectors 8x, at recall and speed similar to scalar quantization. Qdrant shipped TurboQuant within seven weeks of Google Research's announcement."
    link: { label: Read the TurboQuant Article, href: /articles/turboquant-quantization/ }
    visual: { name: research-in-action, figure: compression }
  - id: index-building
    tag: 5x Faster Index Builds
    title: PiPNN Builds the Same HNSW Index in 1/5 the Time
    text: PiPNN, an index-building method, builds the same HNSW graph from small overlapping groups of points. On a Ryzen 5 9600X, it built an index segment of about 1 million vectors in 16.2 s, against 84.0 s for a standard HNSW build, at equal or slightly higher recall@10.
    link: { label: Read the PiPNN Article, href: /articles/faster-indexing-at-scale-with-pipnn/ }
    visual: { name: research-in-action, figure: pipnn }
  - id: query-cut
    tag: Faster Sparse Search
    title: Query Cutting Speeds Up the Slowest Sparse Searches
    text: Query cutting keeps only a sparse query's strongest dimensions, so the search walks fewer posting lists. On 2 million embeddings from four sparse models, a cut kept 95% recall@10 or more, and the slowest searches ran 1.4x to 2.6x faster than exact search.
    link: { label: Read the Query Cutting Article, href: /articles/sparse-query-cutting/ }
    visual: { name: research-in-action, figure: query-cut }
  - id: relevance-feedback
    tag: Results Tuned by Feedback
    title: Relevance Feedback Carries Your Ratings Into the Next Search
    text: Rate the first results, by hand or with a model. Qdrant folds those ratings into the next retrieval to surface more of the relevant documents.
    link: { label: Read the Relevance Feedback Article, href: /articles/relevance-feedback/ }
    visual: { name: research-in-action, figure: relevance-feedback }
---
