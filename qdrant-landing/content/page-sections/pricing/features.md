---
# Features by Tier (pricing.ts featuresByTier).
section: comparison-table
weight: 30
layout: plans
header: { title: Features by Tier, action: { label: Compare All Features, href: "/pricing/comparison/" } }
columns: [{ label: OSS }, { label: Free Tier }, { label: Standard Tier, highlight: true }, { label: Premium Tier }]
groups:
  - rows:
      - { label: Cloud Inference, values: [false, true, true, true] }
      - label: Cloud Providers
        values: [Depends on chosen infrastructure, "AWS, Azure, GCP", "AWS, Azure, GCP", "AWS, Azure, GCP"]
      - { label: Uptime SLA, values: [false, false, "99.5%", "Single AZ: 99.9%, Multi AZ: 99.95%"] }
      - label: Automation
        values: [false, "API, Terraform, Pulumi, CLI", "API, Terraform, Pulumi, CLI", "API, Terraform, Pulumi, CLI"]
      - { label: Vertical Up & Downscaling, values: [No resource usage safe guards, false, true, true] }
      - { label: Horizontal Up & Downscaling, values: [No automated shard rebalancing, false, true, true] }
      - { label: Topology Aware Multi AZ Setup, values: [false, false, false, true] }
      - { label: Backup & Disaster Recovery, values: [Custom automation, false, true, true] }
      - { label: Shard Splitting, values: [false, false, true, true] }
      - { label: GPU Indexing, values: [true, false, true, true] }
      - { label: Support Level, values: [Community, Community, Standard, Premium] }
      - { label: Support Response Times, values: [false, Best effort, "10x5", "24x7"] }
      - { label: Encryption at Rest and in Transit, values: [Depends on chosen infrastructure, true, true, true] }
      - { label: Disk Encryption with Custom Key, values: [Depends on chosen infrastructure, false, false, true] }
      - { label: Private VPC Links, values: [N/A, false, false, true] }
      - { label: Enterprise SSO Authentication, values: [false, false, false, true] }
actions:
  - { label: Get Started, href: "/documentation/quickstart/" }
  - { label: Start Free, href: "https://cloud.qdrant.io/signup" }
  - { label: Deploy on Cloud, href: "https://cloud.qdrant.io/signup" }
  - { label: Talk to Our Engineers, href: "/contact-us/" }
---
