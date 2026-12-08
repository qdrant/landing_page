---
title: Remote Indexing
short_description: "Hand the construction of large HNSW graphs from Qdrant nodes to an external indexing service."
description: "Learn how remote indexing offloads large HNSW graph builds to an external indexing service, how to configure, enable, and monitor it, and how Qdrant falls back to local builds."
weight: 20
---

# Remote Indexing {version="1.21.0"}

Building an HNSW graph is CPU-bound work, while search is mostly IO-bound. When one node does both, you have to overcommit one of them. With remote indexing, a node hands the construction of large HNSW graphs to an external indexing service instead of building them locally. This lets you size search nodes for search and indexers for indexing.

<aside role="status">Remote indexing targets Qdrant Cloud. The indexing service is a separate component, not part of the Qdrant binary. Qdrant Edge doesn't include remote indexing. Without an <code>indexing_service</code> configuration, Qdrant builds every graph locally.</aside>

## How It Works

A node sends a graph build to the indexing service when all of the following conditions hold:

- Remote indexing is [enabled](#enable-or-disable-shared-indexing).
- The vector data of the vector name is at least `min_index_size_bytes`, 128 MB by default.
- The vectors are not multivectors.
- Qdrant is not healing an existing graph. Qdrant heals a graph locally when the old graph holds at least `min_healing_coverage` of the points of the new segment, 50% by default.

For each build, the node submits a task to the indexing service and prepares the payload blocks. The indexer fetches the vectors from the node over the internal gRPC API, builds the graph, and uploads it. The node validates the uploaded graph before it uses it.

Each replica builds its own segments remotely, so with a replication factor above 1, the indexing service builds the same graph once for each replica.

### Failures and Fallback

If a remote build fails, `on_failure` decides what happens:

- `local` (default) builds the graph locally right away.
- `retry` submits the task again with a new token, up to `max_retries` times (3 by default), and then builds locally.

If the indexing service permanently refuses a task, for example because the task is above its size limit, Qdrant builds locally without retrying. Qdrant also gives up on a task if no indexer fetches it within `queue_timeout_sec` (300 seconds by default), or if the indexer stops sending heartbeats for `heartbeat_timeout_sec` (60 seconds by default).

## Requirements

Remote indexing requires these settings:

- `cluster.enabled` set to `true`.
- `service.api_key` set.
- `service.enforce_internal_auth` set to `true`.

Remote indexing doesn't work with `cluster.p2p.enable_tls`. If a requirement isn't met, Qdrant logs an error and remote indexing stays off.

## Configure Remote Indexing

Add an `indexing_service` section to the configuration of every node:

```yaml
cluster:
  enabled: true

service:
  api_key: your_secret_api_key
  enforce_internal_auth: true

indexing_service:
  url: https://indexer:6340
  api_key: your_secret_indexer_key
  advertise_url: http://qdrant-0.qdrant-headless:6335
  enabled_by_default: true
```

These are the main options of the `indexing_service` section:

| Option                 | Default            | Meaning |
| ---------------------- | ------------------ | ------- |
| `url`                  | None               | Where tasks are submitted: the indexing service, or a queue in front of it. With `https://`, the connection is encrypted and the server is verified. |
| `api_key`              | None               | Sent with every submission as `api-key`. Use an `https://` URL with it, or it travels in cleartext, along with the task tokens. |
| `advertise_url`        | None               | Internal gRPC address of this node, as the indexer reaches it. Set it per node. |
| `min_index_size_bytes` | 134217728 (128 MB) | Build remotely only if the vector data of a vector name is at least this large. |
| `on_failure`           | `local`            | What to do when a remote build fails: `local` or `retry`. Refer to [Failures and Fallback](#failures-and-fallback). |
| `enabled_by_default`   | `false`            | Whether new builds use the indexing service until you enable or disable shared indexing at runtime. Refer to [Enable or Disable Shared Indexing](#enable-or-disable-shared-indexing). |

Refer to the [configuration reference](/documentation/ops-configuration/configuration/#configuration-options) for the other options, such as the timeouts, the retry count, and `ca_cert`.

## Enable or Disable Shared Indexing

Configuring `indexing_service` isn't enough to send builds to the indexing service. A node keeps building locally until you enable shared indexing, either by setting `enabled_by_default` to `true`, or at runtime with the cluster settings API:

```http
PUT /cluster/settings/shared_indexing?wait=true
{
    "enabled": true
}
```

After the first `PUT`, Qdrant persists the switch, and it takes precedence over `enabled_by_default`. To read the current state, use `GET /cluster/settings/shared_indexing`. The response has two fields:

- `configured`: whether the node that serves the request has a usable `indexing_service` configuration.
- `enabled`: whether new index builds on that node go to the indexing service. This is always `false` where the indexing service isn't configured.

The `PUT` request accepts only the `enabled` field, and returns a 400 error on a node where `indexing_service` isn't configured. `GET` requires global read access, and `PUT` requires global manage access.

The switch applies to new builds only. A build that was already handed to an indexer keeps using it, and finishes or retries with it.

## Security

The indexing service reads vectors and payload blocks from the node over the internal gRPC API. For this, the internal API accepts calls to `/qdrant.IndexingTask/*` without an API key, and checks them against one-time, per-task tokens instead. Each token is scoped to one vector of one segment under construction, and Qdrant revokes it when the task ends. All other internal calls still need the API key. Refer to [Enforce Authentication on Internal Communication](/documentation/security/#enforce-authentication-on-internal-communication).

## Monitoring

When remote indexing is configured, Qdrant exports `remote_indexing_*` metrics. Refer to [Node Metrics](/documentation/ops-monitoring/monitoring/).
