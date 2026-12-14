---
title: Managed Cloud Pricing by Region
description: List prices for every Qdrant Managed Cloud package, in every AWS, Google Cloud, and Azure region. Prices are per node, billed hourly, with no discounts applied.
layout: managed-cloud
build:
  render: always
button:
  text: Deploy on Cloud
  url: https://cloud.qdrant.io
link:
  text: Try our Pricing Calculator
  url: https://cloud.qdrant.io/calculator
# Regions that run next generation instance types, as <provider>-<region>.
# Maintained by hand: the Cloud API does not expose this.
nextGenerationRegions:
- aws-ap-northeast-2
# Prices come from qdrant-landing/data/managed_cloud_pricing.json and
# managed_cloud_backup_pricing.yaml.
notes:
- Prices are list prices in USD for a single node, before discounts and taxes. A cluster with several nodes or replicas costs the package price times the number of nodes.
- Usage is billed hourly. Partial hours are rounded up to full hours. Monthly prices assume 730 hours.
- The Premium tier adds SSO, private VPC links, a 99.9% uptime SLA, and extra support, with a minimum committed spend. [Talk to our team](/contact-us/) for Premium pricing.
---
