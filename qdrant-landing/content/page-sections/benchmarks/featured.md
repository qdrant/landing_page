---
# The kit's `featured`, for launch the ANN benchmarks (PMM 2026-12-15): its header, facts, and results, with the
# charts of web/pages/benchmarks-hub.tsx (FrontierChart, DatasetBars) and their labels. The data is
# data/marketing-26/single-node-benchmark.json. The kit's held OpenSearch benchmark (`heldFeatured`) isn't cleared for
# publication and isn't here.
section: feature-tabs
weight: 30
id: featured
spacing: compact
header:
  title: "ANN benchmarks: five engines on one server"
  layout: stacked
  action:
    label: Read the report
    href: /benchmarks/ann-benchmarks/
facts:
- title: Datasets
  text: "Four public sets, 1M to 10M vectors, 96 to 1,536 dimensions"
- title: Server
  text: "8 vCPU, 32 GiB memory (Azure Standard D8s v3), client on a separate machine"
- title: Compared with
  text: "Elasticsearch, Milvus, Redis, and Weaviate"
- title: Run
  text: "June 15, 2024, with the engine versions of that date"
items:
- title: Most requests per second at 0.95 precision on all four datasets
  text: "710 to 1,502 requests per second with 100 parallel clients, 1.1 to 1.6x the next engine. Each engine ran several configurations; the chart joins each one's best at every precision."
  visual:
    name: benchmark-frontier
    label: "Four line charts, one per dataset, of requests per second against precision with 100 parallel clients. At precision 0.95 Qdrant serves the most requests per second on every dataset: 1,261 on dbpedia-openai-1M, 1,502 on deep-image-96, 710 on gist-960, and 873 on glove-100."
- title: Lowest single-client latency on two of four datasets
  text: "Mean latency at precision 0.95 or higher: 1.64 ms on dbpedia-openai-1M and 5.36 ms on gist-960, the lowest of the five. Redis was lowest on deep-image-96 and glove-100."
  visual:
    name: benchmark-dataset-bars
    measure: latency
    unit: ms
    decimals: 2
    label: "Bar charts, one per dataset, of mean latency in ms with one client at precision 0.95 or higher. Qdrant is lowest on dbpedia-openai-1M (1.64) and gist-960 (5.36), Redis on deep-image-96 (2.57) and glove-100 (5.18)."
- title: "10M vectors indexed in 11 minutes, against 5.1 hours for Elasticsearch"
  text: "Upload and indexing time for the fastest configuration that reaches precision 0.95. Qdrant indexed fastest on deep-image-96 and gist-960, and Milvus on dbpedia-openai-1M and glove-100."
  visual:
    name: benchmark-dataset-bars
    measure: indexing
    unit: Minutes
    decimals: 1
    flag:
      engine: Weaviate
      note: "Weaviate's time is recorded the same on every dataset, likely an error"
    label: "Bar charts, one per dataset, of upload and indexing time in minutes at precision 0.95. On deep-image-96's 10M vectors Qdrant took 11.0 minutes and Elasticsearch 308.4. Milvus was fastest on dbpedia-openai-1M and glove-100."
---
