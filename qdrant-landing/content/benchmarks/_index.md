---
# The benchmarks page on the marketing-26 design, at /benchmarks/. It follows the brand kit's web/pages/benchmarks-hub.tsx
# (out of draft 2026-12-15), with its copy word for word from the kit's web/content/benchmarks-hub.ts: the featured
# benchmark, the benchmark log, datasets and tooling, the FAQ, and the closing call to action. The description, keywords,
# preview image, and schema are the old page's.
#
# Its sections are the files in content/page-sections/benchmarks/ (`sectionsFrom`, since this folder holds the benchmark
# pages), in the order of their weights. The pages in this folder keep the old design through the cascade, except the
# ones that set their own type (the filtered search benchmark and the ANN benchmarks report).
# The old introduction, filtered search introduction, and FAQ pages, removed at the relaunch: this page covers them.
aliases:
  - /benchmarks/benchmarks-intro/
  - /benchmarks/filtered-search-intro/
  - /benchmarks/benchmark-faq/
title: Vector Search Benchmarks
type: marketing-26/benchmarks
outputs: [html, markdown]
sectionsFrom: /page-sections/benchmarks
description: The first comparative benchmark and benchmarking framework for vector search engines.
keywords:
  - vector databases comparative benchmark
  - vector search comparative benchmark
  - ANN Benchmark
  - Qdrant vs Milvus
  - Qdrant vs Weaviate
  - Qdrant vs Redis
  - Qdrant vs ElasticSearch
  - benchmark
  - performance
  - latency
  - RPS
  - comparison
  - vector search
  - embedding
preview_image: /benchmarks/benchmark-1.png
seo_schema: { "@context": "https://schema.org", "@type": "Article", "headline": "Vector Search Comparative Benchmarks", "image": [ "https://qdrant.tech/benchmarks/benchmark-1.png" ], "abstract": "The first comparative benchmark and benchmarking framework for vector search engines", "datePublished": "2022-08-23", "dateModified": "2022-08-23", "author": [{ "@type": "Organization", "name": "Qdrant", "url": "https://qdrant.tech" }] }
 
cascade:
  - type: marketing/benchmarks
---