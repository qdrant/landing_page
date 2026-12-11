---
title: Monitor a Space
short_description: "Watch traffic, latency, points, and storage for a Qdrant Serverless space, or collect them in your own monitoring stack."
description: "Monitor a Qdrant Serverless space: view request rates, search latency, points, and storage, collect metrics with a metrics-only API key, and tell space health from platform health."
weight: 60
---

# Monitor a Space

There are no nodes to watch on serverless, so monitoring is about your workload rather than your infrastructure: how much traffic the space is serving, how fast it's answering, and how much data it holds.

## View Metrics

View a space's metrics to see how much traffic it serves, how fast it answers, and how much data it holds.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

Open the space and go to the **Metrics** tab. Choose a time range at the top of the tab, and select **Refresh** to load the latest data. The tab shows:

- **Search requests** and **write requests**, with the request rate over time in requests per second
- **Search latency**, averaged across collections and weighted by each collection's search rate
- **Points**, the total number of points stored
- **Storage used**, the bytes stored across all collections

For points and storage, the tab also shows how much they changed in the selected time range.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

For the current state of each collection, run `metrics summary`. It shows the points, storage, search and write rates, and average search latency per collection, next to the space's limits.

```sh
qcloud serverless space metrics summary <SPACE_ID>
```

For usage over time, run `metrics usage`. The `--since` flag sets the time range, and `--collection` limits the output to one collection.

```sh
qcloud serverless space metrics usage <SPACE_ID> --since 24h
```

{{< /tab >}}
{{< /tabs >}}

## Collect Metrics Externally

A space serves Prometheus-compatible metrics at the `/sys_metrics` path of its endpoint, for example `https://<your-space-endpoint>/sys_metrics`. The metrics cover only that space.

To scrape them, create a [metrics-only API key](/documentation/serverless/security/#allowed-operations) and pass it in the `api-key` header. The key can read metrics and nothing else, so it's safe to hand to a collector.

## Alerts

When something in a space needs your attention, an alert appears on the space's **Alerts** tab, and the account owner gets an email. A space has the following alerts:

| Alert | When it fires |
|---|---|
| **Collection storage is almost full** | A collection's storage is above the alert threshold of the [storage limit per collection](/documentation/serverless/spaces/#max-storage-per-collection). |
| **Collection indexed storage is almost full** | A collection's indexed storage is above the alert threshold of the indexed storage limit per collection. |
| **Collection limit reached** | The space has reached its maximum number of collections, and new collections are rejected. |
| **API key is about to expire** | At least one API key of the space expires within 7 days. |
| **Space storage is approaching its limit** | The space's storage is above the alert threshold of its [storage limit](/documentation/serverless/spaces/#max-storage-per-space). |
| **Space storage limit reached** | The space's storage has reached its storage limit. |
| **Monthly spend is approaching its limit** | The space's spend this month is above the alert threshold of its [monthly spend limit](/documentation/serverless/spaces/#max-monthly-spend-for-searches-and-writes). |
| **Monthly spend limit reached** | The space's spend this month has reached its monthly spend limit. |

When a reached limit stops blocking a space, for example because a new month started or you raised the limit, the account owner gets an email that the space has resumed.

With the `qcloud` CLI, run `qcloud serverless space alert list <SPACE_ID>`, and add `--state firing` to show only active alerts.

### Adjust Alert Thresholds

The collection storage alerts and the space limit alerts fire at an alert threshold, 80% of the limit by default. You can raise or lower each threshold:

- The collection storage alerts share one threshold. See [Max Storage per Collection](/documentation/serverless/spaces/#max-storage-per-collection).
- The space storage and monthly spend limits each have their own threshold. See [Cost Control and Quotas](/documentation/serverless/spaces/#cost-control-and-quotas).

The collection limit and API key expiry alerts have fixed thresholds.

## Logs

Serverless doesn't offer operational logs or audit logs. If you need an audit trail for compliance, use a dedicated cluster.

## Space Health and Platform Health

Your space's metrics tell you about your workload, not about Qdrant Cloud itself. When latency rises or requests fail and your own metrics look normal, check the [Qdrant Cloud status page](https://status.qdrant.io/) before digging further.
