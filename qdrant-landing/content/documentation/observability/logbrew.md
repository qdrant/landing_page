---
title: LogBrew
short_description: "Send Qdrant Prometheus metrics and OpenTelemetry traces and logs to LogBrew over OTLP/HTTP."
description: "Monitor Qdrant in LogBrew by forwarding Prometheus metrics with the OpenTelemetry Collector and exporting application traces and logs over OTLP/HTTP."
---

# LogBrew

[LogBrew](https://logbrew.co/) is an observability platform for error tracking, logs, distributed traces, metrics, and product analytics. It accepts OpenTelemetry data natively over OTLP/HTTP and exposes project telemetry through its dashboard, CLI, and hosted MCP server.

Qdrant exposes Prometheus metrics at its `/metrics` endpoint, as described in the [monitoring guide](/documentation/ops-monitoring/monitoring/). You can scrape those metrics with the OpenTelemetry Collector and forward them to LogBrew over OTLP/HTTP, and send application traces and logs from OpenTelemetry-instrumented Qdrant clients to the same endpoint.

## Usage

### OpenTelemetry Collector for Qdrant metrics

Configure the OpenTelemetry Collector with a `prometheus` receiver that scrapes Qdrant and an `otlp_http` exporter pointing at LogBrew:

```yaml
receivers:
  prometheus:
    config:
      scrape_configs:
        - job_name: qdrant
          scrape_interval: 30s
          static_configs:
            - targets: ["localhost:6333"]

exporters:
  otlp_http/logbrew:
    endpoint: https://api.logbrew.co
    compression: gzip
    headers:
      x-logbrew-key: ${env:LOGBREW_INGEST_KEY}

service:
  pipelines:
    metrics:
      receivers: [prometheus]
      exporters: [otlp_http/logbrew]
```

If your Collector is older than 0.144.0, use `otlphttp` instead of `otlp_http`.

### Application traces and logs via OTLP/HTTP

If you instrument your Qdrant application with an OpenTelemetry SDK or tool such as [OpenLIT](/documentation/observability/openlit/) or [OpenLLMetry](/documentation/observability/openllmetry/), set the standard OTLP environment variables:

```shell
export OTEL_EXPORTER_OTLP_ENDPOINT="https://api.logbrew.co"
export OTEL_EXPORTER_OTLP_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_COMPRESSION="gzip"
export OTEL_EXPORTER_OTLP_HEADERS="x-logbrew-key=<LOGBREW_INGEST_KEY>"
```

The exporter appends `/v1/logs`, `/v1/traces`, and `/v1/metrics` automatically.

## Further Reading

- [LogBrew OpenTelemetry (OTLP) guide](https://docs.logbrew.co/guides/opentelemetry)
- [Qdrant monitoring and telemetry](/documentation/ops-monitoring/monitoring/)
