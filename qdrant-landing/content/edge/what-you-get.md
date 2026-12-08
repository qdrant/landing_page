---
section: feature-grid
weight: 40
columns: 4
appearance: cards
marker: none
header:
  kicker: What You Get
  title: Search Locally, Sync Centrally
  description: Running on the device doesn't mean the device is on its own. Each Edge Shard is self-contained, manages its own vector and payload storage, and runs search locally. Sync it with a collection on a central Qdrant server.
items:
- title: Build the index where the compute is.
  text: Building an index takes more compute than an edge device has. Write your points to a Qdrant server as well as the local shard, let the server build the index, and sync back only the segments that changed.
  cover:
    name: drawing
    drawing: edge-index-card
- title: Back up and restore a device.
  text: Push a shard's data to a central Qdrant server, and restore it when a device is replaced, reset, or provisioned for the first time.
  cover:
    name: drawing
    drawing: edge-backup-card
- title: Analyze across the whole fleet.
  text: Pull data from Edge Shards across your fleet into one Qdrant server when you need to query or analyze across devices rather than within one.
  cover:
    name: drawing
    drawing: edge-analyze-card
- title: Keep the fleet on the same data.
  text: Synchronize Edge Shards through a central Qdrant server to keep every device working from the same set.
  cover:
    name: drawing
    drawing: edge-sync-card
---
