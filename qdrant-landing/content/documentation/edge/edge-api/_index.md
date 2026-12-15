---
title: "Edge API"
short_description: "Reference for the Qdrant Edge API: the EdgeShard methods available in Python and Rust, with their parameters and return values."
description: "Reference for the Qdrant Edge API. Covers the EdgeShard methods available in the Python bindings and the Rust crate, including parameters, return values, and language differences."
weight: 9
partition: develop
---

# The Edge API

To work with a Qdrant Edge Shard, use the [Python Bindings for Qdrant Edge](https://pypi.org/project/qdrant-edge-py/) package or the [`qdrant-edge` Rust crate](https://crates.io/crates/qdrant-edge). Both expose an `EdgeShard` type with methods to manage data, query it, and restore snapshots.

For task-oriented introductions, refer to the [Quickstart](/documentation/edge/edge-quickstart/) and the [Data Synchronization Patterns](/documentation/edge/edge-data-synchronization-patterns/).

## Reference

| Page | What it covers |
| --- | --- |
| [Shard Lifecycle](/documentation/edge/edge-api/shard-lifecycle/) | Creating, loading, inspecting, flushing, and closing an Edge Shard, and reading its metadata with `info` |
| [Configuration](/documentation/edge/edge-api/configuration/) | `EdgeConfig`, dense and sparse vector parameters, optimizer settings and `optimize`, and WAL options |
| [Updating Data](/documentation/edge/edge-api/updating-data/) | The `update` method and the full set of update operations |
| [Reading Data](/documentation/edge/edge-api/reading-data/) | `query`, `scroll`, grouping, `retrieve`, `count`, and `facet` |
| [Snapshots](/documentation/edge/edge-api/snapshots/) | Unpacking snapshots, reading manifests, and applying snapshots to a shard |

## Language Differences

The Python bindings and the Rust crate cover the same core surface, but they are not identical. Each method notes the languages it is available in. The most significant differences are:

- Rust exposes [`query_groups`](/documentation/edge/edge-api/reading-data/#query_groups), [`search_matrix`](/documentation/edge/edge-api/reading-data/#search_matrix), and `fully_indexed_fields`, which have no Python equivalent. All three require the `EdgeShardRead` trait in scope.
- Rust closes a shard by dropping it, while Python has an explicit `close` method.
- WAL options, the configuration setters, and cancelling `optimize` are Rust only.
- Python's [`EdgeConfig`](/documentation/edge/edge-api/configuration/#edgeconfig) always requires `vectors` or `sparse_vectors`, so adjusting a tunable parameter on an existing shard means redeclaring its vectors. Rust can build a configuration that sets only tunables.
- [Applying a snapshot](/documentation/edge/edge-api/snapshots/#apply-a-snapshot) updates the shard in place in Python, but returns a new shard in Rust.

## More Examples

The Qdrant GitHub repository contains examples of using the Qdrant Edge API in [Python](https://github.com/qdrant/qdrant/tree/dev/lib/edge/python/examples) and [Rust](https://github.com/qdrant/qdrant/tree/dev/lib/edge/publish/examples).
