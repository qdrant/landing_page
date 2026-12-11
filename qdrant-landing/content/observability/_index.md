---
# The Observability page on the marketing-26 design, at /observability/. It follows the brand kit's
# web/pages/observability.tsx, with its copy word for word from the kit's web/content/observability.ts; Lucide icon names
# in kebab case, the site's own links relative. The Console's Metrics tab stands in for the site's chart image.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Qdrant Cloud Observability: Metrics, Monitoring, and Alerting'
description: Track query latency, throughput, and infrastructure health on Qdrant Cloud. Metrics come in OpenMetrics format for Prometheus, Grafana, or Datadog, with built-in alerting.
keywords: qdrant observability, vector database monitoring, openmetrics, prometheus, grafana, datadog, query latency, alerting
type: marketing-26/observability
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
