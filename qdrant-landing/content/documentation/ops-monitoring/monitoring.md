---
title: Monitoring & Telemetry
short_description: "Expose Qdrant metrics in Prometheus and OpenMetrics format and integrate with Grafana for cluster, collection, and node-level dashboards."
description: "Scrape Qdrant metrics in Prometheus and OpenMetrics format and visualize cluster, collection, and node-level telemetry in Grafana monitoring dashboards."
weight: 5
aliases:
  - /documentation/monitoring
  - /documentation/ops-monitoring/monitoring
  - /documentation/operations/monitoring
---

# Monitoring & Telemetry

On Qdrant Cloud, you can watch a cluster in the Cloud Console, receive email alerts, and scrape metrics into your own monitoring system. Refer to [Monitoring Qdrant Cloud Clusters](/documentation/cloud/cluster-monitoring/) for the Console views and alerts, and [Scrape Metrics with Prometheus and Grafana](/documentation/cloud/cluster-monitoring-prometheus/) for a step-by-step setup. To send metrics to a tool you already run, such as Datadog or New Relic, refer to the [Observability integrations](/documentation/observability/). This page describes the metrics and telemetry endpoints that Qdrant itself provides, on Qdrant Cloud and when self-hosting.

Qdrant exposes its metrics in [Prometheus](https://prometheus.io/docs/instrumenting/exposition_formats/#text-based-format)/[OpenMetrics](https://github.com/OpenObservability/OpenMetrics) format, so you can integrate them easily
with the compatible tools and monitor Qdrant with your own monitoring system. You can
use the `/metrics` endpoint and configure it as a scrape target.

Metrics endpoint: on Qdrant Cloud, the `/metrics` path of each [node endpoint](/documentation/cloud/cluster-access/#node-specific-endpoints), called with a Database API key. When self-hosting, <http://localhost:6333/metrics>.

The integration with Qdrant is easy to
[configure](https://prometheus.io/docs/prometheus/latest/getting_started/#configure-prometheus-to-monitor-the-sample-targets)
with Prometheus and Grafana.

If you would rather have an agent handle this, the Set up monitoring prompt asks it to select the right configuration for your deployment type and recommend the alerts worth wiring up.

{{< prompt "set-up-monitoring" >}}

## Metrics

Qdrant exposes various metrics in Prometheus/OpenMetrics format, commonly used together with Grafana for monitoring.

Two endpoints are available:

- `/sys_metrics` (Qdrant Cloud only) for metrics about your cluster, like CPU, memory, disk utilisation, collection metrics and load balancer telemetry. For more information, see [Qdrant Cloud Monitoring](/documentation/cloud/cluster-monitoring/).

- `/metrics` for metrics of a Qdrant node/peer, refer to [all metrics](#node-metrics-metrics).

Note that `/metrics` only reports metrics for the peer connected to. It is therefore important to scrape from each peer individually, even if a load balancer is involved.

### Node Metrics `/metrics`

Each Qdrant node will expose the following metrics.

Counters - such as the number of created snapshots - are reset when the node is restarted.

**Application Metrics**

| Name                                | Type    | Meaning                        |
| ----------------------------------- | ------- | ------------------------------ |
| app_info                            | gauge   | Qdrant server name and version |
| app_status_recovery_mode            | gauge   | If started in recovery mode    |
| quota_exceeded                      | gauge   | If a configured resource quota is exceeded, per resource <sup>(v1.19+)</sup> [^metrics-quota] |

[^metrics-quota]: Only reported for resources that have a quota configured. See [Monitoring Quotas](/documentation/ops-configuration/quotas/#monitoring-quotas).

**Collection Metrics**

| Name                                              | Type    | Meaning                                                                                               |
| ------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------- |
| collections_total                                 | gauge   | Number of collections                                                                                 |
| collection_points                                 | gauge   | Number of points, per collection <sup>(v1.16+)</sup>                                                  |
| collection_vectors                                | gauge   | Number of vectors, per collection and vector name <sup>(v1.16+)</sup>                                 |
| collections_vector_total                          | gauge   | Number of vectors in all collections                                                                  |
| collection_indexed_only_excluded_points           | gauge   | Number of points excluded in [`indexed_only`](/documentation/search/search/#search-api)  search, per collection and vector name <sup>(v1.16+)</sup> |
| collection_active_replicas_min                    | gauge   | Minimum number of active replicas across all collections and shards <sup>(v1.16+)</sup>               |
| collection_active_replicas_max                    | gauge   | Maximum number of active replicas across all collections and shards <sup>(v1.16+)</sup>               |
| collection_dead_replicas                          | gauge   | Number of non-active replicas across all collections and shards <sup>(v1.16+)</sup>                   |
| collection_running_optimizations                  | gauge   | Number of running optimization tasks, per collection <sup>(v1.16+)</sup>                              |
| collection_hardware_metric_cpu                    | counter | CPU measurements of a collection, per collection <sup>(v1.13+)</sup> [^metrics-hwreporting]           |
| collection_hardware_metric_payload_io_read        | counter | Payload IO read operations measurement, per collection <sup>(v1.13+)</sup> [^metrics-hwreporting]     |
| collection_hardware_metric_payload_io_write       | counter | Payload IO write operations measurement, per collection <sup>(v1.13+)</sup> [^metrics-hwreporting]    |
| collection_hardware_metric_payload_index_io_read  | counter | Payload index read operations measurement, per collection <sup>(v1.13+)</sup> [^metrics-hwreporting]  |
| collection_hardware_metric_payload_index_io_write | counter | Payload index write operations measurement, per collection <sup>(v1.13+)</sup> [^metrics-hwreporting] |
| collection_hardware_metric_vector_io_read         | counter | Vector IO read operations measurement, per collection <sup>(v1.13+)</sup> [^metrics-hwreporting]      |
| collection_hardware_metric_vector_io_write        | counter | Vector IO write operations measurement, per collection <sup>(v1.13+)</sup> [^metrics-hwreporting]     |

[^metrics-hwreporting]: Only reported if hardware metrics are enabled in the configuration. See `service.hardware_reporting` in the [configuration](/documentation/ops-configuration/configuration/).

**Snapshot Metrics**

| Name                                    | Type    | Meaning                                                                     |
| --------------------------------------- | ------- | --------------------------------------------------------------------------- |
| snapshot_creation_running               | gauge   | Number of snapshots being created, per collection <sup>(v1.16+)</sup>       |
| snapshot_recovery_running               | gauge   | Number of snapshots being recovered, per collection <sup>(v1.16+)</sup>     |
| snapshot_created_total                  | counter | Number of created snapshots since start, per collection <sup>(v1.16+)</sup> |

**API Response Metrics**

| Name                                | Type      | Meaning                                                            |
| ----------------------------------- | --------- | ------------------------------------------------------------------ |
| rest_responses_total                | counter   | Number of responses through REST API [^metrics-per-collection]     |
| rest_responses_fail_total           | counter   | Number of failed responses through REST API                        |
| rest_responses_avg_duration_seconds | gauge     | Average response duration in REST API                              |
| rest_responses_min_duration_seconds | gauge     | Minimum response duration in REST API                              |
| rest_responses_max_duration_seconds | gauge     | Maximum response duration in REST API                              |
| rest_responses_duration_seconds     | histogram | Histogram of response durations in the REST API <sup>(v1.8+)</sup> |
| grpc_responses_total                | counter   | Number of responses through gRPC API [^metrics-per-collection]     |
| grpc_responses_fail_total           | counter   | Number of failed responses through REST API                        |
| grpc_responses_avg_duration_seconds | gauge     | Average response duration in gRPC API                              |
| grpc_responses_min_duration_seconds | gauge     | Minimum response duration in gRPC API                              |
| grpc_responses_max_duration_seconds | gauge     | Maximum response duration in gRPC API                              |
| grpc_responses_duration_seconds     | histogram | Histogram of response durations in the gRPC API <sup>(v1.8+)</sup> |

[^metrics-per-collection]: When `/metrics?per_collection=true` is used, these metrics include a `collection` label. See [Per-Collection API Metrics](#per-collection-api-metrics).

 The output does not include metrics for the collection info, listing, and snapshot endpoints.

**Process Metrics**

| Name                                | Type    | Meaning                                                                                                                       |
| ----------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------- |
| memory_active_bytes                 | gauge   | Total number of bytes in active pages allocated by the application ([ref](https://jemalloc.net/jemalloc.3.html#stats.active)) |
| memory_allocated_bytes              | gauge   | Total number of bytes allocated by the application ([ref](https://jemalloc.net/jemalloc.3.html#stats.allocated))              |
| memory_metadata_bytes               | gauge   | Total number of bytes dedicated to allocator metadata ([ref](https://jemalloc.net/jemalloc.3.html#stats.metadata))            |
| memory_resident_bytes               | gauge   | Maximum number of bytes in physically resident data pages mapped ([ref](https://jemalloc.net/jemalloc.3.html#stats.resident)) |
| memory_retained_bytes               | gauge   | Total number of bytes in virtual memory mappings ([ref](https://jemalloc.net/jemalloc.3.html#stats.retained))                 |
| process_threads                     | gauge   | Number of used system threads <sup>(v1.16+)</sup>                                                                             |
| process_open_mmaps                  | gauge   | Number of open memory maps <sup>(v1.16+)</sup>                                                                                |
| system_max_mmaps                    | gauge   | System wide maximum number of open memory maps <sup>(v1.16+)</sup>                                                            |
| process_open_fds                    | gauge   | Number of open file descriptors <sup>(v1.16+)</sup>                                                                           |
| process_max_fds                     | gauge   | Maximum number of open file descriptors <sup>(v1.16+)</sup>                                                                   |
| process_minor_page_faults_total     | counter | Number of minor page faults encountered by the process <sup>(v1.16+)</sup>                                                    |
| process_major_page_faults_total     | counter | Number of major page faults encountered by the process <sup>(v1.16+)</sup>                                                    |

**Cluster Metrics (Consensus)**

Metrics reporting the current cluster consensus state of the node. Exposed only
when distributed mode is enabled.

| Name                             | Type    | Meaning                                                                 |
| -------------------------------- | ------- | ----------------------------------------------------------------------- |
| cluster_enabled                  | gauge   | If distributed mode is enabled [^metrics-distributed]                   |
| cluster_peers_total              | gauge   | Number of cluster peers [^metrics-distributed]                          |
| cluster_term                     | counter | Raft consensus term [^metrics-distributed]                              |
| cluster_commit                   | counter | Raft consensus commit - last committed operation [^metrics-distributed] |
| cluster_pending_operations_total | gauge   | Number of pending consensus operations [^metrics-distributed]           |
| cluster_voter                    | gauge   | If a consensus voter (`1`) or learner (`0`) [^metrics-distributed]      |

[^metrics-distributed]: Only reported if distributed mode (cluster mode) is enabled. Enabled by default in all Qdrant Cloud environments. See `cluster.enabled` in the [configuration](/documentation/ops-configuration/configuration/).

**Remote Indexing Metrics**

Exposed only when [remote indexing](/documentation/ops-optimization/remote-indexing/) is configured.

| Name                                             | Type    | Meaning |
| ------------------------------------------------ | ------- | ------- |
| remote_indexing_tasks_registered_total           | counter | Number of remote indexing tasks registered, one per attempt <sup>(v1.21+)</sup> |
| remote_indexing_submit_failures_total            | counter | Number of task submissions that failed <sup>(v1.21+)</sup> |
| remote_indexing_submit_refused_permanently_total | counter | Number of task submissions refused for good, which Qdrant builds locally <sup>(v1.21+)</sup> |
| remote_indexing_tasks_succeeded_total            | counter | Number of graphs built remotely and used <sup>(v1.21+)</sup> |
| remote_indexing_tasks_failed_total               | counter | Number of failures reported by the indexer <sup>(v1.21+)</sup> |
| remote_indexing_heartbeats_missed_total          | counter | Number of task leases that expired without a heartbeat <sup>(v1.21+)</sup> |
| remote_indexing_queue_timeouts_total             | counter | Number of tasks that no indexer fetched within the queue lease <sup>(v1.21+)</sup> |
| remote_indexing_heartbeats_total                 | counter | Number of heartbeats received <sup>(v1.21+)</sup> |
| remote_indexing_validation_failures_total        | counter | Number of uploaded graphs rejected by validation <sup>(v1.21+)</sup> |
| remote_indexing_retries_total                    | counter | Number of resubmissions with a new token <sup>(v1.21+)</sup> |
| remote_indexing_fallbacks_total                  | counter | Number of remote builds that fell back to the local builder <sup>(v1.21+)</sup> |
| remote_indexing_cancelled_total                  | counter | Number of tasks cancelled by Qdrant <sup>(v1.21+)</sup> |
| remote_indexing_local_for_healing_total          | counter | Number of builds large enough for remote indexing that stayed local to heal an old graph <sup>(v1.21+)</sup> |
| remote_indexing_remote_over_healing_total        | counter | Number of builds sent to remote indexing instead of healing an old graph that covers too few points <sup>(v1.21+)</sup> |
| remote_indexing_local_for_multivector_total      | counter | Number of builds large enough for remote indexing that stayed local because the vectors are multivectors <sup>(v1.21+)</sup> |
| remote_indexing_bytes_served_total               | counter | Number of vector bytes served to indexers <sup>(v1.21+)</sup> |
| remote_indexing_graph_bytes_received_total       | counter | Number of graph bytes received from indexers <sup>(v1.21+)</sup> |
| remote_indexing_queued_time_ms_total             | counter | Time from submission to fetch by an indexer, summed, in milliseconds <sup>(v1.21+)</sup> |
| remote_indexing_running_time_ms_total            | counter | Time from fetch by an indexer to the outcome, summed, in milliseconds <sup>(v1.21+)</sup> |
| remote_indexing_accept_time_ms_total             | counter | Time spent converting uploaded graphs, summed, in milliseconds <sup>(v1.21+)</sup> |
| remote_indexing_tasks_active                     | gauge   | Number of remote indexing tasks waiting for an indexer <sup>(v1.21+)</sup> |
| remote_indexing_enabled                          | gauge   | If new index builds may go to the indexing service (`1`) or stay local (`0`) <sup>(v1.21+)</sup> |

### Metrics Configuration {version="1.16.0"}

In self-hosted environments you have further configuration options for metrics.

By default, all Qdrant metrics have no application namespace prefix. You may set
a prefix with `service.metrics_prefix` in the
[configuration](/documentation/ops-configuration/configuration/).

To achieve this you may use the following environment variable for example:

```bash
QDRANT__SERVICE__METRICS_PREFIX="qdrant_"
```

### Per-Collection API Metrics {version="1.18.0"}

By default, the API response metrics (`rest_responses_*`, `grpc_responses_*`) are global — they don't distinguish between collections. To request per-collection breakdowns, add `?per_collection=true` to the `/metrics` endpoint:

```bash
curl http://localhost:6333/metrics?per_collection=true
```

Enabling per-collection mode replaces the global metrics entirely. The unlabeled `rest_responses_total` and `grpc_responses_total` are not returned when per-collection data is enabled. Instead, `rest_responses_total` carries four labels (`method`, `endpoint`, `status`, `collection`) and `grpc_responses_total` carries three (`endpoint`, `status`, `collection`):

```text
rest_responses_total{method="POST",endpoint="/collections/{collection_name}/points/search",status="200",collection="my-collection"} 42
grpc_responses_total{endpoint="/qdrant.Points/Search",status="0",collection="my-collection"} 17
```

The `endpoint` label uses the route template, not the resolved path. The actual collection name is in the separate `collection` label.

<aside role="status">Per-collection metrics increase the cardinality of the <code>/metrics</code> output. In deployments with many collections, ensure that your monitoring infrastructure can handle the additional label values.</aside>

## Telemetry Endpoint

Qdrant also provides a `/telemetry` endpoint, which provides information about the current state of the database, including the number of vectors, shards, and other useful information. You can find the full documentation for this endpoint in the [API reference](https://api.qdrant.tech/api-reference/service/telemetry).

As of v1.19.0, telemetry includes a top-level `quota` field. See [Monitoring Quotas](/documentation/ops-configuration/quotas/#monitoring-quotas).

## Cluster-Wide Telemetry

The `/telemetry` endpoint reports from the point of view of the peer being queried. Qdrant also provides a `/cluster/telemetry` endpoint, which aggregates telemetry from all peers.

This includes less information than `/telemetry`, but provides information like shard transfer progress more reliably.
You can find the full documentation for this endpoint in the [API reference](https://api.qdrant.tech/api-reference/distributed/cluster-telemetry).

## Kubernetes Health Endpoints {version="1.5.0"}

Qdrant exposes three endpoints, namely
[`/healthz`](http://localhost:6333/healthz),
[`/livez`](http://localhost:6333/livez) and
[`/readyz`](http://localhost:6333/readyz), to indicate the current status of the
Qdrant server.

These currently provide the most basic status response, returning HTTP 200 if
Qdrant is started and ready to be used.

Regardless of whether an [API key](/documentation/security/#authentication) is configured,
the endpoints are always accessible.

You can read more about Kubernetes health endpoints
[here](https://kubernetes.io/docs/reference/using-api/health-checks/).
