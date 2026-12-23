---
title: Datadog
short_description: "Monitor Qdrant in Datadog with the official integration to track REST and gRPC performance, cluster readiness, and deployment health."
description: "Install the Datadog integration for Qdrant to collect real-time metrics on REST, gRPC, and cluster health and visualize them in your Datadog dashboards."
---

![Datadog Cover](/documentation/observability/datadog/datadog-cover.jpg)

[Datadog](https://www.datadoghq.com/) is a cloud-based monitoring and analytics platform that offers real-time monitoring of servers, databases, and numerous other tools and services. It provides visibility into the performance of applications and enables businesses to detect issues before they affect users.

You can install the [Qdrant integration](https://docs.datadoghq.com/integrations/qdrant/) to get real-time metrics to monitor your Qdrant deployment within Datadog including:

- The performance of REST and gRPC interfaces with metrics such as total requests, total failures, and time to serve to identify potential bottlenecks and mitigate them.

- Information about the readiness of the cluster, and deployment (total peers, pending operations, etc.) to gain insights into your Qdrant deployment.

### Usage

- With the [Datadog Agent installed](https://docs.datadoghq.com/agent/basic_agent_usage), run the following command to add the Qdrant integration:

```shell
datadog-agent integration install -t datadog-qdrant==1.0.0
```

- Edit the `conf.d/qdrant.d/conf.yaml` file in your [Agent's configuration directory](https://docs.datadoghq.com/agent/guide/agent-configuration-files/#agent-configuration-directory) to start collecting your [Qdrant metrics](/documentation/ops-monitoring/monitoring/).

Most importantly, set the `openmetrics_endpoint` value to the `/metrics` endpoint of your Qdrant instance.

```yaml
instances:
    ## @param openmetrics_endpoint - string - optional
    ## The URL exposing metrics in the OpenMetrics format.
  - openmetrics_endpoint: http://localhost:6333/metrics
```

If the Qdrant instance requires authentication, you can specify the token by configuring [`extra_headers`](https://github.com/DataDog/integrations-core/blob/26f9ae7660f042c43f5d771f0c937ff805cf442c/openmetrics/datadog_checks/openmetrics/data/conf.yaml.example#L553C1-L558C35).

```yaml
# @param extra_headers - mapping - optional
# Additional headers to send with every request.
extra_headers:
   api-key: <QDRANT_API_KEY>
```

- Restart the Datadog agent.

- You can now head over to the Datadog dashboard to view the [metrics](https://docs.datadoghq.com/integrations/qdrant/#data-collected) emitted by the Qdrant check.

## Managed Cloud

Qdrant Cloud clusters expose cluster-wide metrics, including infrastructure telemetry such as disk usage, at the `/sys_metrics` endpoint. See [Cluster Metrics Reference](/documentation/cloud/cluster-metrics-reference/) for the full list and [Cluster Monitoring with Prometheus](/documentation/cloud/cluster-monitoring-prometheus/) for more on the endpoint. To scrape it with the Datadog integration, point `openmetrics_endpoint` at `/sys_metrics` on your cluster endpoint and pass a read-only database API key in `extra_headers`.

The endpoint uses the Prometheus federation format, in which every metric is `untyped`. Datadog's OpenMetrics check drops untyped metrics unless the configuration gives them a type, so with only the endpoint changed the check collects 0 metrics while its health check still reports OK. List each `/sys_metrics` metric you want under `extra_metrics` with an explicit `type`. The metric name is the key, and `name` sets the name it gets in Datadog. Use the type shown in the [Cluster Metrics Reference](/documentation/cloud/cluster-metrics-reference/).

```yaml
instances:
  - openmetrics_endpoint: https://<cluster-endpoint>/sys_metrics
    extra_headers:
      api-key: <READ_ONLY_DB_API_KEY>
    extra_metrics:
      - kubelet_volume_stats_used_bytes:
          name: disk.used_bytes
          type: gauge
      - kubelet_volume_stats_capacity_bytes:
          name: disk.capacity_bytes
          type: gauge
```

Restart the Datadog Agent after changing the configuration.

## Further Reading

- [Getting started with Datadog](https://docs.datadoghq.com/getting_started/)
- [Qdrant integration source](https://github.com/DataDog/integrations-extras/tree/master/qdrant)
