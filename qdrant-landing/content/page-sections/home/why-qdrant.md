---
section: feature-rows
weight: 30
header:
  title: Filter, Fuse, and Rerank Results Inside the Engine
# The line and button on the heading's right, as a super-heading (the kit's split closing).
closing:
  text: Tune each stage of retrieval to your accuracy, speed, and cost goals.
  action: { label: See How the Engine Works, href: /qdrant-vector-database/ }
# Each row shows its concept diagram alone, most of them in a 552 by 368 frame (the kit's DIAGRAM_ASPECT).
rows:
  - title: One-Stage Filtering Across Any Metadata
    text: Filter on nested fields, full text, numbers, and geo. Qdrant checks each filter while it searches the graph, so results stay accurate as filters narrow.
    link: { label: Filtering on the Engine Page, href: "/qdrant-vector-database/#filtering" }
    visual: { name: diagram, diagram: filtered-route, aspect: "552 / 368" }
  - title: Combine Keyword and Semantic Search
    text: Match exact terms and meaning together, with BM25, sparse, and dense results fused by rank or score.
    link: { label: Hybrid Search on the Engine Page, href: "/qdrant-vector-database/#hybrid-search" }
    visual: { name: diagram, diagram: hybrid, aspect: "552 / 320", phoneAspect: "1 / 1" }
  - title: Maximize Recall With Multivectors
    text: Store several vectors per point, such as ColBERT token vectors or image and text embeddings, and score each document on its best-matching parts.
    link: { label: Multivectors on the Engine Page, href: "/qdrant-vector-database/#multivectors" }
    visual: { name: diagram, diagram: late-interaction, aspect: "552 / 368", phoneAspect: "1 / 1" }
  - title: Rerank Top Results With Score Formulas
    text: Boost scores with formulas over payload fields, and diversify the top results with MMR.
    link: { label: Reranking on the Engine Page, href: "/qdrant-vector-database/#score-boosting" }
    visual: { name: diagram, diagram: rerank, aspect: "552 / 368" }
  - title: Compress Vectors With Quantization
    text: Compress vectors 4x to 32x with TurboQuant, and rescore top results with the original vectors.
    link: { label: Quantization on the Engine Page, href: "/qdrant-vector-database/#quantization" }
    visual: { name: diagram, diagram: turboquant-rotate, aspect: "552 / 368" }
---
