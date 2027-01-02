---
# The kit's benchmarkLog and logGroups, with the section's labels from web/pages/benchmarks-hub.tsx. Links to
# qdrant.tech are relative, and the ANN benchmarks report is /benchmarks/ann-benchmarks/. The kit's held entries (`heldLogItems`: the
# OpenSearch benchmark and the two Amazon catalog reports) aren't cleared for publication and aren't here.
section: filterable-index
weight: 40
id: log
header:
  title: Benchmark Log
filterTitle: Filter
groups:
- id: industry
  label: Category
  options:
  - Filtered search
  - Speed and scale
  - Memory and cost
  - Search quality
  - Indexing and freshness
  - Sparse and multi-vector
- id: comparison
  label: Compared with
  options: ["Other engines", "Qdrant only"]
- id: source
  label: Run by
  options: ["Qdrant", "Third party"]
- id: format
  label: Format
  options: ["Report", "Article", "Mentioned in"]
searchPlaceholder: Search benchmarks
countLabel: ["benchmark", "benchmarks"]
emptyText: No benchmarks match these filters
items:
- name: Sparse query cutting
  title: "Faster sparse search by cutting low-weight query dimensions, at little cost to relevance"
  meta: Article · 12/26
  href: /articles/sparse-query-cutting/
  facets:
    industry: ["Sparse and multi-vector"]
    comparison: ["Qdrant only"]
    source: ["Qdrant"]
    format: ["Article"]
  hero:
    stat: 1.5 to 2.6x
    label: "faster p99 sparse search, with recall@10 at 95% or more"
    caption: "p99 speedup, recall@10"
    chart:
      kind: hbars
      better: higher
      marker:
        value: 1
        label: full query
      bars:
      - label: Granite-30M
        value: 2.6
        display: "2.6x · 96.0%"
        qdrant: true
      - label: SparseUp v1
        value: 2.5
        display: "2.5x · 95.2%"
        qdrant: true
      - label: SlideOn
        value: 1.7
        display: "1.7x · 96.2%"
        qdrant: true
      - label: SPLADE
        value: 1.5
        display: "1.5x · 98.6%"
        qdrant: true
  detail:
    summary: "How much sparse search speeds up when the lowest-weight dimensions of a query are dropped, and what that costs in recall, across four sparse models and in hybrid search."
    facts:
    - label: Result
      value: "Slow queries 1.4 to 2.6x faster at p95/p99 with recall@10 at 95% or more"
    - label: Compared with
      value: "Exact sparse search, no cut"
    - label: Dataset
      value: "Natural Questions, 2M sparse embeddings from four models: SPLADE, Granite-30M, SlideOn, SparseUp v1"
    - label: Setup
      value: "max_sparse_dims, coming in Qdrant 1.21 and available now in the qdrant/qdrant:dev image; MacBook Pro, M4 Max, 14 CPU cores, 48 GB"
    - label: Run by
      value: Qdrant
    - label: Date
      value: "December 2, 2026"
    source:
      label: Read the article
      href: /articles/sparse-query-cutting/
- name: arXiv 2611.09501
  title: Research on e-means clustering at 10B vectors that cites Qdrant-FineWeb-10B as a first open dataset at that scale
  meta: Mentioned in · 11/26 · Third party
  href: "https://arxiv.org/abs/2611.09501"
  facets:
    source: ["Third party"]
    format: ["Mentioned in"]
  hero:
    caption: "GPU hours, 10B vectors, log"
    chart:
      kind: hbars
      log: true
      note: "Their DINO10B run, Table 7"
      bars:
      - label: e-means
        value: 9.01
        display: "9.01"
        qdrant: true
      - label: "Lloyd, IVF"
        value: 122.76
        display: "122.76"
      - label: "Lloyd, exact"
        value: 6784
        display: "6,784"
  detail:
    summary: "A paper from Meta FAIR, École des Ponts and INRIA on e-means, a k-means variant, run on the authors' own 10B-vector dataset, DINO10B. It cites Qdrant-FineWeb-10B as a first step toward clean, open datasets at the 10B scale. The chart shows the paper's numbers, not Qdrant's."
    facts:
    - label: Result
      value: "On all 10B vectors, e-means beat exact k-means' test loss in 9.01 GPU hours on one machine, against 6,784 GPU hours on 64 machines (Table 7)"
    - label: Compared with
      value: "Lloyd's k-means, exact and with IVF"
    - label: Dataset
      value: "DINO10B, the authors' own; Qdrant-FineWeb-10B is cited, not evaluated"
    - label: Setup
      value: "The authors', in the paper"
    - label: Run by
      value: "Third party: Meta FAIR, École des Ponts, INRIA"
    - label: Date
      value: November 2026
    source:
      label: Read the paper on arXiv
      href: "https://arxiv.org/abs/2611.09501"
- name: PiPNN
  title: Build the same HNSW graph 5 to 8x faster on datasets of about 1M vectors
  meta: Article · 11/26
  href: /articles/faster-indexing-at-scale-with-pipnn/
  facets:
    industry: ["Indexing and freshness"]
    comparison: ["Qdrant only"]
    source: ["Qdrant"]
    format: ["Article"]
  hero:
    stat: 5 to 8x
    label: "faster HNSW builds on three 1M datasets, with recall@10 slightly higher and search as fast or slightly faster"
    caption: "Build time, seconds"
    chart:
      kind: vbars
      better: lower
      note: Ryzen 9 5900XT
      series:
      - name: PiPNN
        qdrant: true
      - name: Default builder
      groups:
      - label: glove-100
        values:
        - value: 9.9
          display: "9.9"
        - value: 63.3
          display: "63.3"
      - label: sift-128
        values:
        - value: 7.6
          display: "7.6"
        - value: 45.9
          display: "45.9"
      - label: cohere-wiki-1M
        values:
        - value: 26.5
          display: "26.5"
        - value: 210.6
          display: "210.6"
  detail:
    summary: "Index build time and search quality with PiPNN, an experimental graph builder behind a feature flag, against Qdrant's default HNSW builder."
    facts:
    - label: Result
      value: "Builds 5 to 8x faster (cohere-wiki-1M: 26.5 s vs 210.6 s); recall@10 0.3 to 0.7 points higher; search as fast or slightly faster"
    - label: Compared with
      value: "Qdrant's default HNSW builder"
    - label: Dataset
      value: "glove-100, sift-128, cohere-wiki-1M (about 1M vectors each)"
    - label: Setup
      value: "Qdrant 1.20.1; Ryzen 5 9600X and Ryzen 9 5900XT; m=16, ef_construct=100"
    - label: Run by
      value: Qdrant
    - label: Date
      value: "November 25, 2026"
    source:
      label: Read the article
      href: /articles/faster-indexing-at-scale-with-pipnn/
    note: "Experimental, behind a feature flag."
- name: Vector quantization guide
  title: "Which quantization method to use, and what you trade in memory, speed and recall"
  meta: Article · 11/26
  href: /articles/vector-quantization-guide/
  facets:
    industry: ["Memory and cost"]
    comparison: ["Qdrant only"]
    source: ["Qdrant"]
    format: ["Article"]
  hero:
    stat: 4 to 32x
    label: "smaller searched copy; TurboQuant keeps float32 recall to 16x (Quora, Cohere)"
    caption: "Recall@10 vs compression"
    chart:
      kind: scatter
      logX: true
      xLabel: "Compression, log scale"
      yLabel: "Recall@10"
      xTicks: [1, 4, 8, 16, 32]
      yTicks: [0.94, 0.97, 1]
      points:
      - label: float32
        x: 1
        y: 0.994
        pos: below
      - label: Scalar
        x: 4
        y: 0.993
        pos: below
      - label: TQ 4-bit
        x: 8
        y: 0.994
        qdrant: true
        pos: above
      - label: TQ 2-bit
        x: 16
        y: 0.994
        qdrant: true
        pos: above
      - label: TQ 1-bit
        x: 32
        y: 0.98
        qdrant: true
        pos: left
      - label: Binary
        x: 32
        y: 0.943
        pos: left
  detail:
    summary: "Scalar, binary, product and TurboQuant quantization compared on memory, speed and recall, and when to use each."
    facts:
    - label: Result
      value: The searched copy 4 to 64x smaller; the best methods keep rescored recall within 0.01 of float32
    - label: Compared with
      value: float32 HNSW
    - label: Dataset
      value: "Four BEIR sets (SciFact, NFCorpus, FiQA, Quora); Cohere embed-english-v3.0 and BGE-small embeddings"
    - label: Setup
      value: "Qdrant 1.20.0 in Docker, 8 vCPU, 32 GiB VM; m=16, ef_construct=100"
    - label: Run by
      value: Qdrant
    - label: Date
      value: "November 4, 2026"
    source:
      label: Read the article
      href: /articles/vector-quantization-guide/
- name: Embedding Gemma 2
  title: Fit into 77x less vector RAM with 1-bit vectors and rescoring
  meta: Article · 10/26
  href: /blog/embeddinggemma-2/
  facets:
    industry: ["Memory and cost"]
    comparison: ["Qdrant only"]
    source: ["Qdrant"]
    format: ["Article"]
  hero:
    stat: 77x
    label: "less vector RAM at 256 dimensions, keeping 94.5% of nDCG@10"
    caption: "Vector RAM, 10M documents"
    chart:
      kind: hbars
      better: lower
      note: At $2 per GB of RAM a month
      bars:
      - label: "float32, 768 dims"
        value: 30.7
        display: 30.7 GB · $61/mo
      - label: "1-bit, 256 dims"
        value: 0.4
        display: 0.4 GB · $0.80/mo
        qdrant: true
  detail:
    summary: "Vector memory and retrieval quality for Embedding Gemma 2 in Qdrant with 1-bit TurboQuant, at full and reduced dimensions."
    facts:
    - label: Result
      value: "10M documents: 30.7 GB of vector RAM in float32 vs 0.4 GB at 1 bit and 256 dimensions with rescoring (77x less, 94.5% of nDCG@10 kept); 768 dimensions at 1 bit: 30x less, 99.0% kept"
    - label: Compared with
      value: Exact search over full-size float32 vectors
    - label: Dataset
      value: "BEIR SciFact, NFCorpus, ArguAna, SCIDOCS and FiQA, averaged"
    - label: Setup
      value: Not stated
    - label: Run by
      value: Qdrant
    - label: Date
      value: "October 6, 2026"
    source:
      label: Read the post
      href: /blog/embeddinggemma-2/
- name: ANN benchmarks
  title: "Single node speed (2024) and filtered search (2023): at 0.95 precision, Qdrant served 1.1 to 1.6x the requests per second of the next engine on four datasets"
  meta: Report · 6/24
  href: /benchmarks/ann-benchmarks/
  facets:
    industry: ["Speed and scale", "Filtered search"]
    comparison: ["Other engines"]
    source: ["Qdrant"]
    format: ["Report"]
  hero:
    stat: 1.1 to 1.6x
    label: "the requests per second of the next engine, at 0.95 precision (2024 versions)"
    caption: RPS at 0.95 precision
    chart:
      kind: hbars
      better: higher
      note: dbpedia-openai-1M
      bars:
      - label: Qdrant
        value: 1261
        display: "1,261"
        qdrant: true
      - label: Weaviate
        value: 1142
        display: "1,142"
      - label: Elasticsearch
        value: 717
        display: "717"
      - label: Redis
        value: 709
        display: "709"
      - label: Milvus
        value: 219
        display: "219"
  detail:
    summary: "Our original ANN benchmarks in one report. Qdrant, Elasticsearch, Milvus, Redis and Weaviate on the same single server, each at its best setting for a given precision: requests per second with 100 parallel clients, latency with one client, and indexing time. Redis had the lower single-client latency on two of the four datasets. Also covers the 2023 filtered search run on 11 datasets."
    facts:
    - label: Result
      value: "At precision 0.95: 710 to 1,502 RPS, 1.1 to 1.6x the next engine; lowest single-client p95 latency on 2 of 4 datasets"
    - label: Compared with
      value: "Elasticsearch, Milvus, Redis, Weaviate (2024 versions)"
    - label: Dataset
      value: "dbpedia-openai-1M (1,536 dims), deep-image-96 (10M), gist-960 (1M), glove-100 (1.2M)"
    - label: Setup
      value: "Azure D8s v3 server (8 vCPU, 32 GiB), D8ls v5 client; engines in Docker capped at 25 GB; best of several HNSW settings per engine"
    - label: Run by
      value: Qdrant
    - label: Date
      value: "June 15, 2024; filtered search February 13, 2023; first published August 23, 2022"
    source:
      label: Read the report
      href: /benchmarks/ann-benchmarks/
    note: Engine versions from 2023 and 2024.
---
