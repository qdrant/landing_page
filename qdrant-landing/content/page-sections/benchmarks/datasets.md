---
# The kit's datasets.
section: feature-grid
weight: 50
id: datasets
appearance: listing
header:
  title: Datasets and Tooling
  description: "Open datasets with exact ground truth, and the harnesses behind the results on this page."
items:
- tag: Datasets
  title: Qdrant/FineWeb-10B
  icon: database
  href: "https://huggingface.co/datasets/Qdrant/FineWeb-10B"
  points:
  - text: Text
  - text: 10.07B dense + 10.07B sparse
  - text: gte-multilingual-base
  - text: "Ground truth: dense, sparse, filtered"
  - text: Hugging Face
- tag: Datasets
  title: Qdrant/PubMed-MV
  icon: book-open
  href: "https://huggingface.co/datasets/Qdrant/PubMed-MV"
  points:
  - text: Text
  - text: "23.9M dense + sparse, 8.37B multi-vector tokens"
  - text: BGE-M3
  - text: "Ground truth: dense, sparse, multi-vector"
  - text: Hugging Face
- tag: Datasets
  title: Coyo-Vector-Embeddings
  icon: images
  href: "https://huggingface.co/blog/Qdrant/fineweb-10b-release"
  points:
  - text: Image and text
  - text: "15.4M dense, 2048 dimensions"
  - text: Qwen3-VL-Embedding-2B
  - text: "Ground truth: dense"
  - text: Release post
- tag: Tooling
  title: qdrant-labs/supernova
  icon: orbit
  href: "https://github.com/qdrant-labs/supernova"
  points:
  - text: "Embedding, brute-force ground truth, loading, load generation"
  - text: Distributed runs at billion scale
  - text: GitHub
- tag: Tooling
  title: qdrant/vector-db-benchmark
  icon: gauge
  href: "https://github.com/qdrant/vector-db-benchmark"
  points:
  - text: Load harness for approximate nearest neighbor runs
  - text: "Every engine's configuration"
  - text: GitHub
- tag: Tooling
  title: qdrant-labs/modern-quantization-bench
  icon: layers
  href: "https://github.com/qdrant-labs/modern-quantization-bench"
  points:
  - text: Quantization runs on real datasets
  - text: CLI and explorer
  - text: GitHub
---
