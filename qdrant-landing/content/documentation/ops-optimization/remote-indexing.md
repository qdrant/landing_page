---
title: Remote Indexing
short_description: "Hand the construction of large HNSW graphs from Qdrant nodes to an external indexing service."
description: "Learn how remote indexing offloads large HNSW graph builds to an external indexing service, how to configure, enable, and monitor it, and how Qdrant falls back to local builds."
weight: 20
---

# Remote Indexing {version="1.21.0"}

HNSW graph construction is CPU-bound, while search is mostly I/O-bound. Remote indexing offloads the construction of large HNSW graphs to an external indexing service, letting you size search and indexing nodes independently for their respective workloads.

<aside role="status">Remote indexing targets Qdrant Cloud. The indexing service is a separate component, not part of the Qdrant binary. Qdrant Edge doesn't include remote indexing. Without an <code>indexing_service</code> configuration, Qdrant builds every graph locally.</aside>

## How It Works

A node builds an HNSW graph remotely when all of the following conditions are met:

- Remote indexing is [enabled](#enable-or-disable-shared-indexing).
- The vector data meets `min_index_size_bytes` (128 MB by default).
- The vectors are not multivectors.
- The existing graph covers less than `min_healing_coverage` of the new segment's points (50% by default). Otherwise, Qdrant heals the graph locally.

The node submits a build task and prepares the payload blocks. The indexer fetches the vectors over the internal gRPC API, builds the graph, and uploads it. The node validates the graph before using it.

Each replica builds its segments independently, so the indexing service builds the same graph once per replica.

# Requirements

Remote indexing requires:

- `cluster.enabled: true`
- `service.api_key` set
- `service.enforce_internal_auth: true`
- `cluster.p2p.enable_tls: false`

If any requirement isn't met, Qdrant logs an error and remote indexing remains disabled.

## Configure Remote Indexing

Add an `indexing_service` section to each node's configuration:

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

Nodes build graphs locally until you enable shared indexing by setting `enabled_by_default` to `true` or using the cluster settings API:

```http
PUT /cluster/settings/shared_indexing?wait=true
{
    "enabled": true
}
```

The API persists the setting, overriding `enabled_by_default`.

To check the current state, use `GET /cluster/settings/shared_indexing`. The response contains two fields:

- `configured`: whether the responding node has a usable `indexing_service` configuration.
- `enabled`: whether remote indexing is enabled on that node. Always `false` if `configured` is `false`.

`PUT` accepts only the `enabled` field and returns a 400 error if the responding node has no usable indexing service configuration. `GET` requires global read access, while `PUT` requires global manage access.

Changes apply only to new builds. In-progress remote builds continue or retry remotely.

## Monitoring

When remote indexing is configured, Qdrant exports `remote_indexing_*` metrics. Refer to [Node Metrics](/documentation/ops-monitoring/monitoring/).

## Failures and Fallback

The `on_failure` setting controls how Qdrant handles failed remote builds:

- `local` (default): falls back to local indexing immediately.
- `retry`: resubmits the task with a new token up to `max_retries` times (3 by default) before falling back to local indexing.

Permanently rejected tasks, such as those exceeding the indexing service's size limit, fall back to local indexing without retries.

A task also fails if:

- No indexer fetches it within `queue_timeout_sec` (300 seconds by default).
- The indexer stops sending heartbeats for `heartbeat_timeout_sec` (60 seconds by default).
