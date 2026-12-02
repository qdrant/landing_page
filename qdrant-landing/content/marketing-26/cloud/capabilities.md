---
section: group
weight: 50
sections:
- section: anchor-nav
  label: Capabilities Included with Every Cloud Cluster
  items:
  - label: Composable Search
    href: "#qdrant-cloud-capabilities-tab-0"
  - label: Control Performance
    href: "#qdrant-cloud-capabilities-tab-1"
  - label: High Availability
    href: "#qdrant-cloud-capabilities-tab-2"
  - label: Defense in Depth
    href: "#qdrant-cloud-capabilities-tab-3"
  - label: Monitoring and Recovery
    href: "#qdrant-cloud-capabilities-tab-4"
  sticky: true
- section: feature-grid
  id: qdrant-cloud-capabilities-tab-0
  header:
    title: Composable Search for the Whole Retrieval Pipeline
    description: You choose how each query is ranked, filtered, and scored. Combine dense vectors, sparse vectors, and metadata filters at query time.
  items:
  - icon: search
    title: Hybrid Search
    text: Keyword and semantic search lives in the same engine. Dense and sparse vectors in one query. Native BM25 and SPLADE++ run alongside dense retrieval.
    href: "/documentation/search/hybrid-queries/"
  - icon: funnel
    title: Filterable HNSW
    text: Latency stays predictable under filters. Filtering integrates with graph traversal, beyond pre- and post-filtering tradeoffs.
    href: "/documentation/search/low-latency-search/"
  - icon: layers
    title: Built-in Multivector
    text: More precise multimodal search in one query. Store multiple vectors per object across text, image, audio, video.
    href: "/documentation/manage-data/vectors/"
  - icon: trending-up
    title: Full-Spectrum Reranking
    text: Apply business logic and token-level precision. Score boosting, ColBERT, and Maximal Marginal Relevance in-engine.
    href: "/documentation/search/search-relevance/"
  - icon: sliders-horizontal
    title: Advanced Metadata Filters
    text: Enable more precise and efficient retrieval. Store metadata in JSON and use advanced filters, such as nested, text, geo, has_vector, and more.
    href: "/documentation/search/filtering/"
  - icon: refresh-cw
    title: Ingestion and Updates
    text: Bulk upserts and streaming. Insert, update, and delete on a live index.
    href: "/documentation/manage-data/points/"
  - icon: cloud-cog
    title: Qdrant Cloud Inference
    text: Embed and query in one round trip. Native embedding generation inside a cluster.
    href: "/documentation/cloud/inference/"
  - icon: thumbs-up
    title: Recommendation API
    text: Get “more like this” with one API call. Positive and negative examples to find similar items.
    href: "/documentation/search/explore/"
  appearance: index
  marker: icon
  tones: teal
- section: feature-grid
  id: qdrant-cloud-capabilities-tab-1
  header:
    title: Control Performance at Scale
    description: The same engine runs from in-memory dev to web-scale production. Tune memory, indexing speed, and capacity for each workload.
  items:
  - icon: minimize-2
    title: Quantization
    text: Up to 32× memory reduction. Scalar, TurboQuant, and binary help strike a balance between accuracy, storage efficiency, and search speed.
    href: "/documentation/manage-data/quantization/"
  - icon: hard-drive
    title: On-Disk Storage
    text: Offload cold vectors and payloads to disk to reduce RAM cost.
    href: "/documentation/manage-data/storage/"
  - icon: maximize-2
    title: Vertical and Horizontal Scaling
    text: Shards rebalance automatically, maintaining optimal performance. Scale clusters up, down, or out.
    href: "/documentation/cloud/cluster-scaling/"
  - icon: cpu
    title: GPU Indexing
    text: Up to 4× faster HNSW indexing. Every node in your cluster gets a dedicated GPU with a simple toggle.
    href: "/documentation/ops-configuration/running-with-gpu/"
  - icon: users
    title: Flexible Multitenancy
    text: Serve thousands of tenants per cluster with payload-based separation. Promote noisy ones to dedicated while traffic continues.
    href: "/documentation/manage-data/multitenancy/"
  - icon: circle-gauge
    title: SIMD and Async I/O
    text: SIMD acceleration across x86 and ARM. io_uring keeps disk throughput high on Cloud volumes.
  appearance: index
  marker: icon
  tones: green
- section: feature-grid
  id: qdrant-cloud-capabilities-tab-2
  header:
    title: High Availability and Recovery
    description: Engine-handled operations on highly available clusters. Continuous backups and live upgrades.
  items:
  - icon: refresh-cw
    title: Zero-Downtime Upgrades
    text: Engine upgrades run while the cluster serves traffic. Multi-version supported.
    href: "/documentation/cloud/cluster-upgrades/"
  - icon: git-branch
    title: Multi-AZ Replication
    text: Up to 99.95% SLA. Three availability zones with automatic failover.
    href: "/documentation/cloud-premium/"
  - icon: database
    title: Backups and Disaster Recovery
    text: Scheduled incremental backups, on-demand snapshots, and restore to any cluster.
    href: "/documentation/cloud/backups/"
  - icon: download
    title: Snapshot Export
    text: Export snapshots to your own object storage for long-term retention or DR.
    href: "/documentation/snapshots/"
  - icon: life-buoy
    title: Engineering Support
    text: Guaranteed response times on critical incidents. Business-hours coverage on Standard, 24/7 on Premium.
    href: "/documentation/support/"
  appearance: index
  marker: icon
  tones: purple
- section: feature-grid
  id: qdrant-cloud-capabilities-tab-3
  header:
    title: Defense in Depth for Production Workloads
    description: Encryption on every channel and volume, granular access control, and private network options. Compliance-ready under SOC 2, HIPAA, and GDPR.
  items:
  - icon: shield-check
    title: Compliance
    text: Reports available under NDA. SOC 2 Type II, HIPAA with BAA, and GDPR with DPA.
    href: "/documentation/cloud-security/"
  - icon: lock-open
    title: Encryption in Transit
    text: End-to-end protection in flight. TLS 1.2+ on every API endpoint and replication channel.
    href: "/documentation/cloud-security/"
  - icon: hard-drive
    title: Encryption at Rest
    text: Storage protected by default; Premium adds customer-managed keys. AES-256 on storage volumes.
    href: "/documentation/cloud-security/"
  - icon: waypoints
    title: Private VPC Links
    text: On Premium, traffic stays on private networks over AWS PrivateLink, GCP Private Service Connect, or Azure Private Link.
    href: "/documentation/cloud-premium/"
  - icon: list-filter
    title: IP Allowlisting
    text: Define your network perimeter explicitly. Restrict cluster access to specific CIDR ranges.
    href: "/documentation/cloud/cluster-access/"
  - icon: key-round
    title: Single Sign-On (SSO)
    text: On Premium, manage Cloud Console sign-in through your identity provider. SAML or OpenID Connect with Okta, Azure AD, Google Workspace, and others.
    href: "/documentation/cloud-account-setup/user-management/"
  appearance: index
  marker: icon
  tones: cyan
- section: feature-grid
  id: qdrant-cloud-capabilities-tab-4
  header:
    title: Monitoring and Observability Toolkit
    description: Monitor cluster health, audit every API call, and visualize capacity in real time. Configurable retention for compliance.
  items:
  - icon: activity
    title: Prometheus Metrics
    text: OpenMetrics-compatible /metrics and /sys_metrics endpoints on every cluster.
    href: "/documentation/cloud/cluster-monitoring-prometheus/"
  - icon: chart-line
    title: Grafana Dashboard
    text: Reference dashboard for cluster health, query latency, and capacity.
    href: https://github.com/qdrant/qdrant-cloud-grafana-dashboard
  - icon: file-text
    title: Audit Logging
    text: 'Logs every API operation: caller, target, and outcome in structured JSON.'
    href: "/documentation/cloud/configure-cluster/"
  - icon: bell-ring
    title: Capacity Alerts
    text: Alerts at 80% RAM and disk utilization, plus CPU throttling.
    href: "/documentation/cloud/cluster-monitoring/"
  - icon: heart-pulse
    title: Health Endpoints
    text: Kubernetes-style /healthz, /livez, /readyz on every node.
    href: "/documentation/ops-monitoring/monitoring/"
  - icon: satellite-dish
    title: Telemetry
    text: Per-segment, per-shard internals with configurable verbosity.
    href: "/documentation/ops-configuration/usage-statistics/"
  appearance: index
  marker: icon
  tones: orange
---
