---
section: steps
weight: 50
layout: cells
header:
  kicker: How to Get Started
  title: From Install To First Query
  description: Install a library and open a file on disk. There is no container to build and nothing to run between your calls.
  action:
    label: Read The Qdrant Edge Synchronization Guide
    href: "/documentation/edge/edge-synchronization-guide/"
steps:
- title: Create or load an Edge Shard on local disk.
  text: Install the Python bindings with pip install qdrant-edge-py, or add the qdrant-edge crate for Rust. Call create to start a new shard at a path you choose, or load to open one that already has data.
- title: Update and query it directly from your application.
  text: Write and query points in the same process, with no client to configure and no connection to open. Call flush to persist writes and optimize to compact the shard. Nothing runs between your calls.
- title: Synchronize with a central Qdrant server whenever you need to.
  text: Apply a partial snapshot from the server with update_from_snapshot in Python, or recover_partial_snapshot in Rust.
---
