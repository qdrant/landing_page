---
section: feature-rows
weight: 70
rows:
- title: Fit Vector Search Into Devices With Limited CPU and Memory
  points:
  - label: Leave CPU and memory for the model running alongside.
    text: Qdrant Edge uses CPU and memory only while your application is calling it, so those resources stay free for the model running alongside it.
  - label: Each device carries its own shard.
    text: An Edge Shard is self-contained and operates independently, so you add a device by creating another shard.
  - label: Build in Python or Rust.
    text: Qdrant Edge ships Python bindings on PyPI and the qdrant-edge crate on crates.io. If your application uses another language, talk to us before you commit to an architecture.
  link:
    label: Read the Qdrant Edge Quickstart
    href: "/documentation/edge/edge-quickstart/"
  visual:
    name: code-tabs
    tabs:
    - label: Python
      language: python
      code: |-
        from pathlib import Path

        SHARD_DIRECTORY = "./qdrant-edge-directory"

        Path(SHARD_DIRECTORY).mkdir(parents=True, exist_ok=True)
    - label: Rust
      # KIT-PENDING: the kit's tokenizer has no Rust (2026-12-16); its TypeScript rules color these lines (const, the
      # string, the call). Use the kit's Rust when it adds one.
      language: typescript
      code: |-
        const SHARD_DIRECTORY: &str = "./qdrant-edge-directory";

        fs_err::create_dir_all(SHARD_DIRECTORY)?;
---
