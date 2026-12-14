---
section: steps
weight: 50
layout: row
header:
  kicker: How to Get Started
  title: Install Qdrant Edge and Query a Shard From Your Application
  description: Install a library and open a file on disk. Qdrant Edge runs only while your application calls it.
  action:
    label: Read the Qdrant Edge Synchronization Guide
    href: "/documentation/edge/edge-synchronization-guide/"
steps:
- icon: hard-drive
  title: Create or load an Edge Shard on local disk.
  text: Install the Python bindings with pip install qdrant-edge-py, or add the qdrant-edge crate for Rust. Call create to start a new shard at a path you choose, or load to open one that already has data.
- icon: search
  title: Update and query it directly from your application.
  text: Write and query points in the same process as your application. Call flush to persist writes and optimize to compact the shard.
- icon: refresh-cw
  title: Synchronize with a central Qdrant server whenever you need to.
  text: Apply a partial snapshot from the server with update_from_snapshot in Python, or recover_partial_snapshot in Rust.
---
