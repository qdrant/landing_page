---
section: feature-rows
weight: 20
rows:
  - tag: Vector database benchmark
    title: Run an Open Source Vector Database Benchmark on Your Vectors
    text: A published vector db comparison describes someone else's machine and dataset. The numbers that decide your project come from your vectors, your filters, and your latency budget.
    points:
      - label: Build the benchmark with Supernova.
        text: "[Supernova](https://github.com/qdrant-labs/supernova) is Qdrant's open source toolkit for vector search benchmarks. It embeds your dataset, computes exact ground truth, loads the vectors into Qdrant, and measures latency and recall under load."
      - label: Compare at the same precision.
        text: Approximate search trades recall for speed, so read each speed figure at a matching recall level.
      - label: Test many index settings in one run.
        text: Supernova sweeps loading and load tests across a matrix of index and search settings and combines them into one report.
    visual:
      name: diagram
      diagram: styled/benchmark
      aspect: 1 / 1
---
