---
section: comparison-table
weight: 60
layout: matrix
header:
  title: Observability That Fits Your Deployment
  description: "Qdrant Cloud surfaces infrastructure and request-level metrics.\n\nApplication-layer tracing, LLM call chains, and end-to-end retrieval quality scoring sit above the database layer and require a separate tool connected to your application code. If you are sizing a complex multi-tenant observability setup or need custom alerting rules validated against your specific workload, contact Qdrant to discuss your architecture."
  action:
    label: Talk Through Your Architecture
    href: /contact-us/
columns:
  - label: Managed Cloud
    icon: cloud
  - label: Hybrid Cloud
    icon: layers
  - label: Private Cloud
    icon: lock
  - label: Open Source
    icon: code
groups:
  - rows:
      - label: Works with your observability stack (Prometheus, Grafana, Datadog, any OpenMetrics tool)
        values:
          - true
          - true
          - true
          - true
      - label: Metrics at a glance in the Cloud Console
        values:
          - true
          - true
          - N/A
          - N/A
      - label: Automatic alerting on cluster health
        values:
          - true
          - true
          - Your own Alerts rules, in your own stack
          - Your own rules, in your own stack
      - label: Where your telemetry goes
        values:
          - Qdrant operates the infrastructure
          - Your stack & Qdrant's platform, both
          - Your stack only, air-gapped by design
          - Your stack only
---
