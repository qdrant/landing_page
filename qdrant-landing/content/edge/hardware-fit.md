---
section: feature-rows
weight: 70
rows:
- tag: Hardware Fit
  title: Built For Constrained Devices
  points:
  - label: Runs on devices with no room for a database process.
    text: Qdrant Edge uses CPU and memory only while your application is calling it, so it isn't taking resources from the model running alongside it.
  - label: Each device carries its own shard.
    text: An Edge Shard is self-contained and operates independently, so adding a device means creating another shard rather than scaling a cluster.
  - label: Python and Rust today.
    text: Qdrant Edge ships Python bindings on PyPI and the qdrant-edge crate on crates.io. If your application uses another language, talk to us before you commit to an architecture.
  link:
    label: Read The Qdrant Edge Quickstart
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
      language: text
      code: |-
        const SHARD_DIRECTORY: &str = "./qdrant-edge-directory";

        fs_err::create_dir_all(SHARD_DIRECTORY)?;
---
