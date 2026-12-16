---
# The ANN benchmarks report on the marketing-26 design, at /benchmarks/ann-benchmarks/: the kit's web/pages/benchmark-report.tsx
# with its singleNodeReport (web/content/single-node-benchmark.ts), word for word. Its figures come from the published
# results files, static/benchmarks/results-1-100-thread-2024-06-15.json and filter-result-2023-02-03.json, and Figure 1's
# data is data/marketing-26/single-node-benchmark.json. The description is the report's entry in the benchmarks page's
# log. The older pages it summarizes (/benchmarks/single-node-speed-benchmark/, its 2022 version, and
# /benchmarks/filtered-search-benchmark/) redirect here (the kit, Head of Growth, 2026-12-15); their files stay, not
# rendered.
aliases:
  - /benchmarks/single-node-speed-benchmark/
  - /benchmarks/single-node-speed-benchmark-2022/
  - /benchmarks/filtered-search-benchmark/
title: "ANN Benchmarks: Single Node Speed and Filtered Search"
description: "Our original ANN benchmarks in one report. Qdrant, Elasticsearch, Milvus, Redis and Weaviate on the same single server, each at its best setting for a given precision: requests per second with 100 parallel clients, latency with one client, and indexing time. Redis had the lower single-client latency on two of the four datasets. Also covers the 2023 filtered search run on 11 datasets."
type: marketing-26/benchmarks
outputs: ["html", "markdown"]
sections:
- section: article
  title: "ANN Benchmarks: Single Node Speed and Filtered Search"
  authors: Qdrant
  date: "Single node run June 15, 2024 · Filtered search run February 13, 2023 · First published August 23, 2022"
  tocTitle: Contents
  density: paper
  back:
    label: All benchmarks
    href: "/benchmarks/#log"
  blocks:
  - type: h2
    id: abstract
    text: Abstract
  - type: p
    text: "We compare five search engines, Qdrant, Elasticsearch, Milvus, Redis, and Weaviate, on approximate nearest neighbor search on one server. Each engine ran several configurations on four datasets, and for each precision we report the best configuration: requests per second with 100 parallel clients, latency with one client, and the time to upload and index the data. At a precision of 0.95, Qdrant served the most requests per second on all four datasets, 1.1 to 1.6x the next engine. Redis had the lowest single-client latency on two of the four datasets, and Milvus indexed fastest on two. The runs used engine versions from June 2024, and every engine has shipped releases since. Section 7 adds our 2023 filtered search run on 11 datasets."
  - type: h2
    id: results
    text: Headline results
  - type: table
    caption: "Table 1. Requests per second at precision 0.95 or higher, 100 parallel clients, best configuration per engine."
    head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"]
    rows:
    - ["dbpedia-openai-1M", "1,261", "1,142", "717", "709", "219"]
    - ["deep-image-96", "1,502", "1,079", "895", "690", "581"]
    - ["gist-960", "710", "496", "275", "160", "282"]
    - ["glove-100", "873", "467", "487", "258", "537"]
  - type: h2
    id: setup
    text: 1. Setup
  - type: list
    items:
    - "Server: 8 vCPU, 32 GiB memory, 64 GiB storage (Azure Standard D8s v3)."
    - "Client: 8 vCPU, 16 GiB memory, 64 GiB storage (Azure Standard D8ls v5), on a separate machine."
    - "Each engine ran in Docker with memory capped at 25 GB, about three times what the largest dataset needs for vectors and index (1M x 1,536 dimensions x 4 bytes x 1.5 is about 8.6 GB)."
    - "The Python client uploads the data, waits for indexing to finish, then searches with 1 or 100 parallel clients."
    - "Each engine ran several index and search configurations, such as HNSW m, ef_construct, and search ef. For each precision threshold we keep the configuration that does best on the measure."
    - "Engine versions were current as of June 15, 2024. Every configuration is in the benchmark repository."
  - type: h2
    id: datasets
    text: 2. Datasets
  - type: table
    caption: Table 2. Datasets.
    head: ["Dataset", "Vectors", "Dimensions", "Distance"]
    rows:
    - ["dbpedia-openai-1M", "1M", "1,536", "Cosine"]
    - ["deep-image-96", "10M", "96", "Cosine"]
    - ["gist-960", "1M", "960", "Euclidean"]
    - ["glove-100", "1.2M", "100", "Cosine"]
  - type: p
    text: "Only dbpedia-openai-1M uses embeddings from a neural text embedding model (OpenAI text-embedding-ada-002). The other three are older, low-dimensional sets from image descriptors and word vectors; we keep them because most published benchmarks use them, so results can be compared."
  - type: h2
    id: throughput
    text: 3. Throughput
  - type: p
    text: "ANN search trades precision for speed, so two results can only be compared at similar precision. Figure 1 plots, for each engine, the best requests per second it reached at each precision, with 100 parallel clients. Up and to the right is better."
  - type: figure
    id: frontier-chart
    label: Figure 1
    caption: "Figure 1. Requests per second against precision, 100 parallel clients. Each line joins an engine's best configurations: no other configuration of that engine is both faster and more precise."
    alt: "Four line charts, one per dataset, of requests per second against precision for five engines."
    visual:
      name: benchmark-frontier
      label: "Four line charts, one per dataset, of requests per second against precision for five engines."
  - type: p
    text: "At precision 0.95, Qdrant's line is the highest on every dataset. Above it Qdrant mostly stays highest, though the order near precision 1.0 varies, and on glove-100 only Milvus passes 0.99. Below 0.95 the order changes on some datasets: on deep-image-96 Weaviate reaches 2,088 requests per second at precision 0.92, and on glove-100 Milvus passes Elasticsearch and Weaviate. Above 0.99, most engines' configurations don't reach the threshold on gist-960 and glove-100, or crashed under the 25 GB limit."
  - type: h2
    id: latency
    text: 4. Latency
  - type: p
    text: "With one client, latency measures how fast a single request returns, which matters more than throughput for real-time applications."
  - type: table
    caption: "Table 3. Mean latency in ms at precision 0.95 or higher, one client, best configuration per engine."
    head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"]
    rows:
    - ["dbpedia-openai-1M", "1.64", "6.20", "9.27", "1.93", "13.84"]
    - ["deep-image-96", "3.12", "9.79", "8.33", "2.57", "7.47"]
    - ["gist-960", "5.36", "21.51", "20.63", "7.48", "8.78"]
    - ["glove-100", "7.12", "16.20", "15.07", "5.18", "10.82"]
  - type: table
    caption: "Table 4. p95 latency in ms at precision 0.95 or higher, one client, best configuration per engine."
    head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"]
    rows:
    - ["dbpedia-openai-1M", "1.86", "8.52", "10.52", "2.51", "20.29"]
    - ["deep-image-96", "3.77", "12.15", "10.22", "3.17", "9.25"]
    - ["gist-960", "6.81", "29.73", "26.27", "9.80", "11.03"]
    - ["glove-100", "9.26", "21.48", "20.00", "6.62", "15.95"]
  - type: p
    text: "Qdrant had the lowest latency on dbpedia-openai-1M and gist-960, and Redis on deep-image-96 and glove-100. Redis's latency rises quickly as parallel requests grow, and part of its single-client speed comes from its own protocol."
  - type: h2
    id: indexing
    text: 5. Indexing
  - type: table
    caption: "Table 5. Upload and indexing time in minutes, the fastest configuration that reaches precision 0.95."
    head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"]
    rows:
    - ["dbpedia-openai-1M", "7.5", "13.9*", "73.1", "36.5", "1.2"]
    - ["deep-image-96", "11.0", "13.9*", "308.4", "106.3", "15.1"]
    - ["gist-960", "6.3", "13.9*", "122.8", "101.9", "7.9"]
    - ["glove-100", "9.5", "13.9*", "96.5", "61.9", "3.7"]
  - type: p
    text: "Milvus indexed fastest on dbpedia-openai-1M and glove-100, and Qdrant on deep-image-96 and gist-960. Elasticsearch was the slowest on every dataset: 5.1 hours for the 10M vectors of deep-image-96, against 11 minutes for Qdrant."
  - type: note
    text: "* The results file records the same 837 seconds for Weaviate on all four datasets, for several configurations, which looks like a recording error. Read Weaviate's indexing times with caution."
  - type: h2
    id: limits
    text: 6. Limits
  - type: list
    items:
    - "Engine versions are from June 2024. All five engines have shipped releases since, so the numbers describe that point in time."
    - "Three of the four datasets use old, low-dimensional vectors that few applications use today."
    - "One server size and a 25 GB memory cap. Some configurations crashed under the cap, which is why some engines have fewer points at high precision."
    - Search in sections 1 to 5 is unfiltered. Filtered search behaves differently; see section 7.
    - "Each engine ran several configurations, but its own team may know settings that do better."
  - type: h2
    id: filtered
    text: "7. Filtered search, 2023"
  - type: p
    text: "In February 2023 we ran the same five engines on filtered search: each query comes with a condition on the payload, such as a keyword, a number range, or a geo radius, and only matching points count as results. The 11 datasets come from the Filtered ANN Benchmark Datasets, built like the ann-benchmarks sets but with payloads and filters. Engine versions are from February 2023, and each engine ran one configuration per dataset."
  - type: table
    caption: "Table 6. Filtered search, 2023: precision and requests per second for each engine's run with the filter applied (precision · RPS)."
    head: ["Dataset", "Qdrant", "Weaviate", "Elasticsearch", "Redis", "Milvus"]
    rows:
    - ["keyword-100", "1.00 · 2,287", "1.00 · 1,135", "1.00 · 560", "0.83 · 10", "1.00 · 20"]
    - ["keyword-2048", "1.00 · 790", "1.00 · 254", "Not run", "1.00 · 830", "1.00 · 47"]
    - ["int-100", "1.00 · 1,260", "1.00 · 403", "1.00 · 223", "1.00 · 171", "0.95 · 25"]
    - ["int-2048", "0.97 · 795", "1.00 · 251", "Not run", "1.00 · 449", "Not run"]
    - ["range-100", "0.44 · 1,119", "Not run", "0.32 · 66", "0.32 · 5", "0.60 · 121"]
    - ["range-2048", "0.55 · 769", "Not run", "Not run", "1.00 · 16", "0.79 · 88"]
    - ["geo-radius-100", "1.00 · 180", "0.22 · 173", "1.00 · 140", "0.83 · 9", "Not run"]
    - ["geo-radius-2048", "1.00 · 732", "0.67 · 138", "Not run", "0.95 · 134", "Not run"]
    - ["100-kw-small-vocab", "0.60 · 628", "0.57 · 283", "1.00 · 21", "0.65 · 46", "0.76 · 71"]
    - ["h-and-m-2048", "0.90 · 573", "0.95 · 171", "Not run", "0.48 · 209", "1.00 · 66"]
    - ["arxiv-titles-384", "0.91 · 1,200", "1.00 · 6", "0.44 · 90", "0.50 · 209", "1.00 · 12"]
  - type: p
    text: "Compare cells at similar precision: a fast result at low precision means the engine missed many of the filter's matches. In this run Qdrant's precision was low on range-100 (0.44), range-2048 (0.55), and 100-kw-small-vocab (0.60)."
  - type: h2
    id: earlier
    text: 8. Earlier runs
  - type: p
    text: "The first single node run, from August 2022, used the same harness on older engine versions. Its raw results stay available in result-2022-08-10.json; the 2024 run in sections 1 to 5 replaces it."
  - type: h2
    id: reproduce
    text: 9. Reproduce
  - type: p
    text: "The harness, every engine's configuration, and the scripts are in github.com/qdrant/vector-db-benchmark, and the filtered datasets are in github.com/qdrant/ann-filtering-benchmark-datasets. The raw results behind every table and figure are in the published results files: results-1-100-thread-2024-06-15.json for the single node run and filter-result-2023-02-03.json for filtered search. If you find a mistake or a better configuration, open an issue or a pull request on the repository."
---
