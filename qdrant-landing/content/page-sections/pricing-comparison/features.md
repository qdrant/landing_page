---
# Every feature by tier: the old comparison page's table (its front matter, before 2026-12-14), word for word,
# in the pricing page's comparison table (content/page-sections/pricing/features.md).
section: comparison-table
weight: 20
layout: plans
header: { title: Features by Tier }
columns: [{ label: OSS }, { label: Free Tier }, { label: Standard Tier, highlight: true }, { label: Premium Tier }]
groups:
  - title: Core Vector Search Capabilities
    rows:
      - { label: Vector Similarity Search, values: [true, true, true, true] }
      - { label: Recommendations & Discovery, values: [true, true, true, true] }
      - { label: Quantization, values: [true, true, true, true] }
      - { label: Hybrid Search, values: [true, true, true, true] }
      - { label: Multi Vector Support, values: [true, true, true, true] }
      - { label: Sparse Vector Support, values: [true, true, true, true] }
      - { label: GPU Indexing, values: [true, false, true, true] }
      - { label: Cloud Inference, values: [false, true, true, true] }
  - title: Data Modeling & Storage
    rows:
      - { label: Multi-Tenancy, values: [true, true, true, true] }
  - title: Deployment & Enterprise
    rows:
      - { label: Cloud Providers, values: [Depends on chosen infrastructure, "AWS, Azure, GCP", "AWS, Azure, GCP", "AWS, Azure, GCP"] }
      - { label: Uptime SLA, values: [false, false, "99.5", "Single AZ: 99.9, Multi AZ: 99.95"] }
  - title: Developer Experience
    rows:
      - { label: Database Web UI, values: [true, true, true, true] }
      - { label: Multi-Cluster Management UI, values: [false, true, true, true] }
      - { label: Automation, values: [false, "API, Terraform, Pulumi, CLI", "API, Terraform, Pulumi, CLI", "API, Terraform, Pulumi, CLI"] }
  - title: Querying / Ranking
    rows:
      - { label: Advanced Payload Filtering (Incl. Geo and Full-Text), values: [true, true, true, true] }
      - { label: Complex Payload Support, values: [true, true, true, true] }
      - { label: Multi-Staged Queries, values: [true, true, true, true] }
      - { label: Score Boosting, values: [true, true, true, true] }
  - title: Scalability & Operations
    rows:
      - { label: Vertical Up & Downscaling, values: [No resource usage safe guards, false, true, true] }
      - { label: Horizontal Up & Downscaling, values: [No automated shard rebalancing, false, true, true] }
      - { label: Highly Availabe Setup, values: [true, false, true, true] }
      - { label: Topology Aware Multi AZ Setup, values: [false, false, false, true] }
      - { label: Disk Performance Tiers, values: [Depends on chosen infrastructure, false, "(AWS only)", "(AWS only)"] }
      - { label: Shard Splitting, values: [false, false, true, true] }
      - { label: Zero Downtime Upgrades, values: [Custom automation, false, true, true] }
      - { label: Optimized Cluster Restarts, values: [false, false, true, true] }
      - { label: Monitoring & Alerting, values: [Manual setup, true, true, true] }
      - { label: Backups & Disaster Recovery, values: [Custom automation, false, true, true] }
      - { label: Dedicated Engineering Support During Migration, values: [false, false, false, true] }
      - { label: Collection Snapshots, values: [true, true, true, true] }
  - title: Security & Compliance
    rows:
      - { label: Create New Clusters from Backups, values: [Custom automation, false, true, true] }
      - { label: JWT Based RBAC, values: [true, true, true, true] }
      - { label: Built-in API Key Revocation, values: [false, true, true, true] }
      - { label: SOC2 Type 2, values: [false, true, true, true] }
      - { label: HIPAA, values: [false, false, true, true] }
      - { label: Encryption at Rest and in Transit, values: [Depends on chosen infrastructure, true, true, true] }
      - { label: Disk Encryption with Custom Key, values: [Depends on chosen infrastructure, false, false, true] }
      - { label: Audit Logging, values: [true, false, true, true] }
      - { label: Enterprise SSO Authentication, values: [false, false, false, true] }
      - { label: Private VPC Links, values: [false, false, false, true] }
      - { label: Support Level, values: [Community, Community, Standard, Premium] }
      - { label: Support Response Times, values: [false, Best effort, "10x5", "24x7"] }
actions:
  - { label: Get Started, href: "/documentation/quickstart/" }
  - { label: Start Free, href: "https://cloud.qdrant.io/signup" }
  - { label: Deploy on Cloud, href: "https://cloud.qdrant.io/signup" }
  - { label: Talk to Our Engineers, href: "/contact-us/" }
---
