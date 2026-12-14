---
section: feature-grid
weight: 40
columns: 4
appearance: cards
marker: none
header:
  kicker: What You Get
  title: Search on the Device and Sync With a Central Qdrant Server
  description: 'Each Edge Shard is self-contained: it manages its own vector and payload storage and runs search locally. Sync it with a collection on a central Qdrant server when you choose.'
items:
- title: Build the index on the server.
  text: 'Let a Qdrant server do the compute-heavy index build: write your points to the server as well as the local shard, then sync back only the segments that changed.'
  cover:
    name: drawing
    drawing: edge-index-card
- title: Back up and restore a device.
  text: Push a shard's data to a central Qdrant server, and restore it when a device is replaced, reset, or provisioned for the first time.
  cover:
    name: drawing
    drawing: edge-backup-card
- title: Analyze across the whole fleet.
  text: Pull data from Edge Shards across your fleet into a central Qdrant server to query or analyze across devices.
  cover:
    name: drawing
    drawing: edge-analyze-card
- title: Keep the fleet on the same data.
  text: Synchronize every Edge Shard through a central Qdrant server.
  cover:
    name: drawing
    drawing: edge-sync-card
---
