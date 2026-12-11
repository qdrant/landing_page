---
section: feature-rows
weight: 20
rows:
  - tag: Written in Rust
    title: Need a Database Written in Rust? Qdrant Is Rust From Storage to API
    text: Qdrant is a vector search engine. Rust gives it memory safety and precise control of memory, so it stays fast and reliable under high load.
    points:
      - label: Keep latency steady under load.
        text: Rust frees memory as soon as a value goes out of scope, so the engine keeps a low memory profile and steady response times as traffic grows.
      - label: Run parallel work safely.
        text: Rust's compiler rules out data races, which lets Qdrant parallelize indexing and search across cores.
      - label: Ship a small image.
        text: The Qdrant Docker image is about 74 MB compressed on Docker Hub.
    visual:
      name: diagram
      diagram: styled/rust-client
      aspect: 552 / 420
---
