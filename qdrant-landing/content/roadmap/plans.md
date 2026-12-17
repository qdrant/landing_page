---
# What the teams are building, by stage: the kit's web/content/roadmap.ts (qdrant.tech's /roadmap/, read
# 2026-12-02). Each item: its product (an id from products), area, title, description, and an optional link.
section: roadmap
weight: 20
products:
- id: qdrant
  label: Qdrant
  title: Open-source vector search
  tone: amaranth
- id: cloud
  label: Qdrant Cloud
  title: Managed and Hybrid Cloud
  tone: indigo
emptyText: Nothing announced here yet. Check back soon, or tell us what you'd like to see.
stages:
- id: in-progress
  title: In Progress
  description: Actively being designed or built. Expect these first.
  items:
  - product: qdrant
    area: Performance
    title: Faster Index Builds
    description: New ways to construct the vector index, including PiPNN and building the graph from half-precision vectors, cut index build time without lowering search quality.
  - product: qdrant
    area: Search
    title: Regex Filters
    description: Filter by regular expressions and substrings, and combine pattern matching with vector similarity in a single query.
  - product: qdrant
    area: Search
    title: Fuzzy Full-Text Search
    description: Match text that is close to the query term, so typos and spelling variants still find the right points.
    link: { label: Track on GitHub, href: https://github.com/qdrant/qdrant/issues/8725 }
  - product: qdrant
    area: Search
    title: Built-In Reranking
    description: Rerank results with a reranking model as part of the query, without a separate reranking step in your application. It handles simple text reranking as well as models that also weigh numbers, dates, or other fields.
  - product: qdrant
    area: Storage
    title: Universal IO
    description: One I/O layer for every storage component, which lays the groundwork for reading vectors, payloads, and indexes from different storage backends.
  - product: qdrant
    area: Scalability
    title: Faster Resharding
    description: Change the number of shards in a running collection in less time.
  - product: qdrant
    area: Multitenancy
    title: Enforced Tenant Filters
    description: A strict mode option that rejects searches without a tenant filter in multitenant collections, so no request can accidentally read across tenants.
  - product: cloud
    area: Deployment
    title: Qdrant Serverless
    description: "Vector search on Qdrant Cloud without clusters or capacity planning: create a collection, load vectors, and search, with usage-based pricing and the same Qdrant API."
    link: { label: Learn more, href: /serverless/ }
  - product: cloud
    area: Scalability
    title: Shared Indexing for Dedicated Clusters
    description: Dedicated clusters can offload indexing to a shared indexing service to reduce CPU usage during writes. This increases write scalability and search performance during write spikes.
  - product: cloud
    area: Performance
    title: New AWS Instance Types
    description: Qdrant Cloud uses new AWS instance types for dedicated clusters with a newer CPU generation, providing up to 16% more requests per second and improving p95 latency by up to 33%.
  - product: cloud
    area: Operations
    title: Improved Cluster Metrics UI
    description: Additional metrics for dedicated clusters. Improved UI to make it easier to understand and explore the metrics.
- id: planned
  title: Planned
  description: Next on our list for the near future. Scope and order may still change.
  items:
  - product: qdrant
    area: Search
    title: Prefetch Scores in Query Results
    description: Return the score from each prefetch stage alongside the final score, so you can feed dense, sparse, and fused scores into your own reranking.
  - product: qdrant
    area: Search
    title: Default Inference Settings per Collection
    description: Set the embedding model and its parameters once in the collection configuration instead of repeating them in every request.
  - product: qdrant
    area: Operations
    title: Built-In MCP Server
    description: An MCP endpoint in Qdrant itself, so AI agents can configure and inspect an instance with the same authentication as the regular API.
  - product: qdrant
    area: Storage
    title: Disk-Optimized HNSW
    description: A variant of the HNSW index designed for on-disk storage, for faster search when the index does not fit in memory.
    link: { label: Track on GitHub, href: https://github.com/qdrant/qdrant/issues/10044 }
  - product: qdrant
    area: Operations
    title: Streaming Snapshots to Remote Storage
    description: Write collection snapshots straight to S3 or another snapshot storage without a temporary local copy, so snapshots no longer need spare disk space.
  - product: cloud
    area: Deployment
    title: Qdrant Serverless GA
    description: General availability launch of Qdrant Serverless in January 2027.
  - product: cloud
    area: Scalability
    title: Cross-Region Replication
    description: Support for additional read replicas for dedicated clusters that are placed in a different cloud region. This can be used to improve availability in case of a region outage or to improve latency for customers in a different region.
  - product: cloud
    area: Performance
    title: New GCP Instance Types
    description: Qdrant Cloud uses new GCP instance types for dedicated clusters with a newer CPU generation, providing up to 8.5% more requests per second and improving p95 latency by up to 9%.
  - product: cloud
    area: Storage
    title: Disk Autoscaling
    description: Disks of dedicated clusters can be automatically scaled up based on usage.
  - product: cloud
    area: Storage
    title: Disk Performance Tiers on Azure
    description: Dedicated clusters on Azure can be configured with faster disks with more IOPS and throughput.
  - product: cloud
    area: Storage
    title: Disk Performance Tiers on GCP
    description: Dedicated clusters on GCP can be configured with faster disks with more IOPS and throughput.
  - product: cloud
    area: Operations
    title: Cross-Region Backups
    description: Cloud backups can be automatically copied to an additional region for disaster recovery.
  - product: cloud
    area: Operations
    title: Configurable Alert Destinations
    description: Alert destinations in Qdrant Cloud can be configured to send alerts to email addresses or webhooks.
  - product: cloud
    area: Security
    title: SCIM for Enterprise SSO
    description: System for Cross-domain Identity Management (SCIM) for SSO setups to enable Qdrant Cloud account membership and permission management through group memberships in the identity provider.
---
