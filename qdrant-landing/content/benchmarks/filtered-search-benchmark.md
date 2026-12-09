---
draft: false
id: 5
title:
description: '<b> Updated: Feb 2023 </b>'

filter_data: /benchmarks/filter-result-2023-02-03.json
date: 2023-02-13
weight: 4
# The page on the marketing-26 design, at /benchmarks/filtered-search-benchmark/. The other benchmark pages and the
# /benchmarks/ list stay on the old design, which still reads this file's title, description, filter_data, and body,
# so they stay as they were (the title stays empty, as on the site). The new page follows the brand kit's
# web/pages/filtered-search-benchmark.tsx: its sections are listed here, with the kit's copy word for word from
# web/content/filtered-search-benchmark.ts. The chart's data is the raw file (static/benchmarks/filter-result-2023-02-03.json,
# still the download) in the kit's shape, as its page computes it: a dataset's two runs are the stops, Regular search
# and Filter search; precision is a metric; latencies in ms. The notes repeat this file's body, word for word.
type: marketing-26/benchmarks
outputs: [html, markdown]
sections:
  - section: page-header
    layout: simple
    kicker: Benchmarks
    title: Filtered search benchmark
    description: February 13, 2023
  - section: benchmark-chart
    switchLabels: { metric: Metric, precision: Plot values }
    stopLabels: { regular_search: Regular search, filter_search: Filter search }
    rawData: { label: Download raw data, href: /benchmarks/filter-result-2023-02-03.json }
    notes:
      - { type: h2, id: filtered-results, text: Filtered Results }
      - { type: p, text: "As you can see from the charts, there are three main patterns:" }
      - type: list
        items:
          - "**Speed boost** - for some engines/queries, the filtered search is faster than the unfiltered one. It might happen if the filter is restrictive enough, to completely avoid the usage of the vector index."
          - "**Speed downturn** - some engines struggle to keep high RPS, it might be related to the requirement of building a filtering mask for the dataset, as described above."
          - "**Accuracy collapse** - some engines are losing accuracy dramatically under some filters. It is related to the fact that the HNSW graph becomes disconnected, and the search becomes unreliable."
      - { type: p, text: "Qdrant avoids all these problems and also benefits from the speed boost, as it implements an advanced [query planning strategy](/documentation/search/#query-planning)." }
      - { type: note, text: "The Filtering Benchmark is all about changes in performance between filter and un-filtered queries. Please refer to the search benchmark for absolute speed comparison." }
    data:
      updated: "February 13, 2023"
      engines: { qdrant: "Qdrant", weaviate: "Weaviate", elasticsearch: "Elasticsearch", redis: "Redis", milvus: "Milvus" }
      metrics:
      - { id: "rps", label: "RPS", unit: "RPS", lowerIsBetter: false }
      - { id: "precision", label: "Precision", unit: "", lowerIsBetter: false }
      - { id: "latency", label: "Latency", unit: "ms", lowerIsBetter: true }
      - { id: "p95", label: "p95 latency", unit: "ms", lowerIsBetter: true }
      precisions: [regular_search, filter_search]
      datasets:
      - { id: "keyword-100" }
      - { id: "range-100" }
      - { id: "int-2048" }
      - { id: "100-kw-small-vocab" }
      - { id: "keyword-2048" }
      - { id: "geo-radius-100" }
      - { id: "range-2048" }
      - { id: "geo-radius-2048" }
      - { id: "int-100" }
      - { id: "h-and-m-2048" }
      - { id: "arxiv-titles-384" }
      results:
        "100-kw-small-vocab":
          filter_search:
            rps: { elasticsearch: 21.16, milvus: 71.34, qdrant: 627.56, redis: 45.89, weaviate: 282.92 }
            precision: { elasticsearch: 0.9966, milvus: 0.7594, qdrant: 0.5975, redis: 0.6482, weaviate: 0.5734 }
            latency: { elasticsearch: 376.47, milvus: 110.57, qdrant: 12.59, redis: 174.05, weaviate: 28.08 }
            p95: { elasticsearch: 816.1, milvus: 147.35, qdrant: 29.45, redis: 297.09, weaviate: 60.87 }
          regular_search:
            rps: { elasticsearch: 18.18, milvus: 406.39, qdrant: 2276.17, redis: 922.16, weaviate: 787.73 }
            precision: { elasticsearch: 0.9102, milvus: 0.3719, qdrant: 0.2951, redis: 0.1917, weaviate: 0.1923 }
            latency: { elasticsearch: 438.62, milvus: 18.27, qdrant: 3.39, redis: 8.53, weaviate: 10.03 }
            p95: { elasticsearch: 561.16, milvus: 29.64, qdrant: 4.17, redis: 9.21, weaviate: 13.24 }
        "arxiv-titles-384":
          filter_search:
            rps: { elasticsearch: 89.7, milvus: 11.87, qdrant: 1199.59, redis: 209.12, weaviate: 6.09 }
            precision: { elasticsearch: 0.4425, milvus: 0.9977, qdrant: 0.9124, redis: 0.4971, weaviate: 0.9956 }
            latency: { elasticsearch: 87.75, milvus: 672.32, qdrant: 6.52, redis: 38.02, weaviate: 1313.62 }
            p95: { elasticsearch: 215.21, milvus: 1121.83, qdrant: 8.45, redis: 140.94, weaviate: 2935.25 }
          regular_search:
            rps: { elasticsearch: 74.74, milvus: 312.54, qdrant: 2032.51, redis: 1412.59, weaviate: 808.21 }
            precision: { elasticsearch: 0.6257, milvus: 0.9937, qdrant: 0.99, redis: 0.9925, weaviate: 0.9924 }
            latency: { elasticsearch: 105.58, milvus: 24.11, qdrant: 3.8, redis: 5.51, weaviate: 9.77 }
            p95: { elasticsearch: 138.71, milvus: 44.64, qdrant: 4.4, redis: 6.32, weaviate: 13.65 }
        "geo-radius-100":
          filter_search:
            rps: { elasticsearch: 140.36, qdrant: 179.99, redis: 8.66, weaviate: 172.68 }
            precision: { elasticsearch: 1, qdrant: 0.9999, redis: 0.8333, weaviate: 0.2183 }
            latency: { elasticsearch: 55.53, qdrant: 44.21, redis: 923.65, weaviate: 46.16 }
            p95: { elasticsearch: 157.34, qdrant: 132.11, redis: 1791.39, weaviate: 114.95 }
          regular_search:
            rps: { elasticsearch: 79.41, qdrant: 2928.09, redis: 1557.77, weaviate: 1062.2 }
            precision: { elasticsearch: 0.9238, qdrant: 0.4006, redis: 0.3459, weaviate: 0.3466 }
            latency: { elasticsearch: 99.33, qdrant: 2.61, redis: 5, weaviate: 7.41 }
            p95: { elasticsearch: 138.59, qdrant: 2.95, redis: 5.75, weaviate: 9.62 }
        "geo-radius-2048":
          filter_search:
            rps: { qdrant: 732.16, redis: 134.3, weaviate: 137.67 }
            precision: { qdrant: 0.9999, redis: 0.9481, weaviate: 0.6745 }
            latency: { qdrant: 8.11, redis: 59.22, weaviate: 57.83 }
            p95: { qdrant: 17.59, redis: 89.85, weaviate: 115.34 }
          regular_search:
            rps: { qdrant: 786.08, redis: 279.57, weaviate: 219.21 }
            precision: { qdrant: 0.4645, redis: 0.3941, weaviate: 0.3961 }
            latency: { qdrant: 4.8, redis: 28.16, weaviate: 36.26 }
            p95: { qdrant: 5.86, redis: 29.86, weaviate: 51.46 }
        "h-and-m-2048":
          filter_search:
            rps: { milvus: 66.21, qdrant: 573.24, redis: 208.57, weaviate: 170.91 }
            precision: { milvus: 0.9995, qdrant: 0.8986, redis: 0.479, weaviate: 0.9546 }
            latency: { milvus: 119.17, qdrant: 11.76, redis: 36.41, weaviate: 46.53 }
            p95: { milvus: 180.39, qdrant: 15.64, redis: 92.1, weaviate: 84.81 }
          regular_search:
            rps: { milvus: 270, qdrant: 758.25, redis: 764.75, weaviate: 249.53 }
            precision: { milvus: 0.9994, qdrant: 0.9982, redis: 0.9987, weaviate: 0.9987 }
            latency: { milvus: 24.82, qdrant: 3.23, redis: 10.05, weaviate: 31.83 }
            p95: { milvus: 40.72, qdrant: 3.65, redis: 11.77, weaviate: 46.15 }
        "int-100":
          filter_search:
            rps: { elasticsearch: 222.54, milvus: 25.19, qdrant: 1260.08, redis: 171.47, weaviate: 403.47 }
            precision: { elasticsearch: 1, milvus: 0.9492, qdrant: 1, redis: 1, weaviate: 1 }
            latency: { elasticsearch: 34.52, milvus: 315.97, qdrant: 6.2, redis: 46.46, weaviate: 19.68 }
            p95: { elasticsearch: 77.3, milvus: 613.44, qdrant: 9.14, redis: 53.76, weaviate: 33.25 }
          regular_search:
            rps: { elasticsearch: 78.77, milvus: 648.67, qdrant: 2858.27, redis: 1443.01, weaviate: 1014.34 }
            precision: { elasticsearch: 0.9228, milvus: 0.4975, qdrant: 0.4143, redis: 0.3462, weaviate: 0.3476 }
            latency: { elasticsearch: 100.11, milvus: 10.92, qdrant: 2.68, redis: 5.39, weaviate: 7.77 }
            p95: { elasticsearch: 144.66, milvus: 15.74, qdrant: 3.16, redis: 6.04, weaviate: 9.74 }
        "int-2048":
          filter_search:
            rps: { qdrant: 795.03, redis: 448.99, weaviate: 251.14 }
            precision: { qdrant: 0.9704, redis: 1, weaviate: 0.9999 }
            latency: { qdrant: 4.05, redis: 17.45, weaviate: 31.59 }
            p95: { qdrant: 5.61, redis: 22.84, weaviate: 47.13 }
          regular_search:
            rps: { qdrant: 797.95, redis: 407.39, weaviate: 242.01 }
            precision: { qdrant: 0.4423, redis: 0.3872, weaviate: 0.3856 }
            latency: { qdrant: 4.86, redis: 19.19, weaviate: 32.8 }
            p95: { qdrant: 5.92, redis: 20.17, weaviate: 47.64 }
        "keyword-100":
          filter_search:
            rps: { elasticsearch: 559.72, milvus: 20.11, qdrant: 2286.96, redis: 10.11, weaviate: 1135.2 }
            precision: { elasticsearch: 1, milvus: 0.9972, qdrant: 1, redis: 0.8291, weaviate: 1 }
            latency: { elasticsearch: 12.91, milvus: 396.2, qdrant: 3.36, redis: 790.65, weaviate: 6.92 }
            p95: { elasticsearch: 24.53, milvus: 806.38, qdrant: 4.41, redis: 1507.53, weaviate: 11.76 }
          regular_search:
            rps: { elasticsearch: 81.1, milvus: 774.68, qdrant: 2836.57, redis: 1510.49, weaviate: 1059.74 }
            precision: { elasticsearch: 0.9247, milvus: 0.4373, qdrant: 0.4085, redis: 0.3508, weaviate: 0.3458 }
            latency: { elasticsearch: 97.24, milvus: 8.91, qdrant: 2.7, redis: 5.16, weaviate: 7.43 }
            p95: { elasticsearch: 133.24, milvus: 12.88, qdrant: 3.12, redis: 5.8, weaviate: 9.59 }
        "keyword-2048":
          filter_search:
            rps: { milvus: 46.71, qdrant: 790.32, redis: 829.88, weaviate: 253.7 }
            precision: { milvus: 0.999, qdrant: 1, redis: 1, weaviate: 1 }
            latency: { milvus: 169.62, qdrant: 2.88, redis: 2.12, weaviate: 31.27 }
            p95: { milvus: 363.11, qdrant: 3.75, redis: 2.66, weaviate: 46.35 }
          regular_search:
            rps: { milvus: 130.13, qdrant: 786.79, redis: 268.76, weaviate: 221.7 }
            precision: { milvus: 0.7491, qdrant: 0.4401, redis: 0.3778, weaviate: 0.3832 }
            latency: { milvus: 58.67, qdrant: 4.64, redis: 28.98, weaviate: 35.85 }
            p95: { milvus: 84.07, qdrant: 5, redis: 30.99, weaviate: 50.72 }
        "range-100":
          filter_search:
            rps: { elasticsearch: 66.05, milvus: 120.78, qdrant: 1118.9, redis: 5.29 }
            precision: { elasticsearch: 0.3236, milvus: 0.6044, qdrant: 0.4397, redis: 0.3186 }
            latency: { elasticsearch: 119.74, milvus: 64.71, qdrant: 7, redis: 1511.28 }
            p95: { elasticsearch: 184.97, milvus: 129.82, qdrant: 10.62, redis: 2190.69 }
          regular_search:
            rps: { elasticsearch: 77.22, milvus: 772.69, qdrant: 2804.84, redis: 1386.21 }
            precision: { elasticsearch: 0.9212, milvus: 0.4355, qdrant: 0.3912, redis: 0.348 }
            latency: { elasticsearch: 102.16, milvus: 8.93, qdrant: 2.73, redis: 5.62 }
            p95: { elasticsearch: 146.03, milvus: 12.97, qdrant: 3.29, redis: 6.26 }
        "range-2048":
          filter_search:
            rps: { milvus: 88.12, qdrant: 769.12, redis: 16.12 }
            precision: { milvus: 0.7929, qdrant: 0.5479, redis: 0.9999 }
            latency: { milvus: 89.07, qdrant: 7.92, redis: 494.75 }
            p95: { milvus: 142.11, qdrant: 9.95, redis: 612.9 }
          regular_search:
            rps: { milvus: 114.39, qdrant: 788.66, redis: 270.31 }
            precision: { milvus: 0.7443, qdrant: 0.4583, redis: 0.3836 }
            latency: { milvus: 67.85, qdrant: 4.64, redis: 29.32 }
            p95: { milvus: 92.91, qdrant: 5.67, redis: 30.88 }
---


## Filtered Results

As you can see from the charts, there are three main patterns:

- **Speed boost** - for some engines/queries, the filtered search is faster than the unfiltered one. It might happen if the filter is restrictive enough, to completely avoid the usage of the vector index.

- **Speed downturn** - some engines struggle to keep high RPS, it might be related to the requirement of building a filtering mask for the dataset, as described above.

- **Accuracy collapse** - some engines are losing accuracy dramatically under some filters. It is related to the fact that the HNSW graph becomes disconnected, and the search becomes unreliable.

Qdrant avoids all these problems and also benefits from the speed boost, as it implements an advanced [query planning strategy](/documentation/search/#query-planning).

<aside role="status">The Filtering Benchmark is all about changes in performance between filter and un-filtered queries. Please refer to the search benchmark for absolute speed comparison.</aside>
