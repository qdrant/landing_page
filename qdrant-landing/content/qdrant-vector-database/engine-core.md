---
# The engine's layers as a stack of rows, the stack itself the tabs, advancing on its own until the reader picks one.
section: feature-tabs
weight: 30
layout: stack
autoplay: 7500
axis: More Abstraction
header:
  title: We Build Search From the Ground Up
  description: To serve every shape of search, Qdrant writes each layer of its engine itself, from the Query API at the top to the Rust core at the bottom.
items:
  - tag: Query
    icon: braces
    detail: "Query API: prefetch, fusion, formulas, MMR"
    title: The Query API Shapes Retrieval to Each Question
    text: Start a Query API call with several prefetched searches, each with its own vector and filter. Then fuse their results, rescore them with a formula, or add variety to the top results. Official clients cover Python, TypeScript, Rust, Go, .NET, and Java.
    link: { label: Learn More About the Query API, href: /documentation/search/hybrid-queries/ }
  - tag: Execution
    icon: workflow
    detail: Planner picks the search path by filter cardinality
    title: Query Planning Picks the Best Search Strategy for Each Filter
    text: Qdrant plans each search segment by segment. For a filtered query, it reads the payload indexes to estimate how many points match. When few match, it scores them straight from the payload index. When many match, it walks the filterable Hierarchical Navigable Small World (HNSW) graph.
    link: { label: Read the Filtered Search Guide, href: /documentation/search-design/vector-search-filtering/ }
  - tag: Indexes
    icon: network
    detail: Filterable HNSW, GPU indexing, sparse vectors, multivectors
    title: Filterable HNSW Indexes With GPU-Accelerated Builds
    text: Qdrant indexes dense vectors with filterable HNSW, its own version of HNSW for filtered search. Sparse vectors get an index of their own, similar to an inverted index. Qdrant can build the graph on GPUs, self-hosted or on Qdrant Cloud clusters on AWS.
    link: { label: Learn More About Indexing, href: /documentation/manage-data/indexing/ }
  - tag: Storage
    icon: hard-drive
    detail: TurboQuant, Gridstore, memory tiers
    title: Storage Sized to Your Memory Budget
    text: "Store vectors compressed up to 32x, in a fraction of the RAM float32 vectors take. Qdrant keeps payloads and sparse vectors in Gridstore, its own custom key-value store. Choose where each part lives with memory tiers: compressed vectors in RAM, originals on disk."
    link: { label: Learn More About Memory Tiers, href: /documentation/ops-configuration/memory-tiers/ }
  - tag: Rust Core
    icon: cpu
    detail: The engine, written in Rust
    title: Built in Rust for a Small Memory Footprint
    text: Qdrant uses Rust for memory safety and full control over the stack and heap. The same Qdrant engine compiles into a server binary and, as Qdrant Edge, into a library that runs inside your application.
    link: { label: Read Why Qdrant Chose Rust, href: /blog/why-rust/ }
---
