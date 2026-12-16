---
section: feature-rows
weight: 40
rows:
  - tag: The Graph Index
    title: Qdrant Keeps Search Fast as Data Grows
    text: Qdrant indexes dense vectors with HNSW, a graph in layers. It walks the graph from the sparse top layer down to the dense bottom layer, where the nearest neighbors are. Filtered search, score boosting, result diversity, and the dense half of hybrid search all run on that graph.
    link: { label: Learn More About the HNSW Index, href: "/documentation/manage-data/indexing/#vector-index" }
    # The search stage at its first frame: a query walking the HNSW graph down its layers.
    visual: { name: diagram, diagram: search-stage, width: 760, aspect: "2 / 1", active: 0 }
---
