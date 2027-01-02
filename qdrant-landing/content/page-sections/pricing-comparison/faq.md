---
# The pricing page's FAQs (content/page-sections/pricing/faq.md, conversion.ts pricingFaq), which the old comparison
# page showed too. Keep the two in step.
section: faq
weight: 30
layout: split
header: { title: FAQs }
items:
  - question: What Happens if I Exceed Free Tier Limits?
    answer: "If your data size growth exceeds the Free Tier limits (1GB RAM and 4GB disk), you can easily upgrade to a Standard Tier and scale up your cluster."
  - question: How Does Qdrant Cloud Pricing Work?
    answer: "Qdrant Cloud pricing is based on resource usage. A bigger cluster costs more. The Free Tier includes 1 GB RAM and 4 GB disk storage. Upgrading gets you a dedicated cluster."
  - question: Can I Migrate from OSS to Qdrant Cloud?
    answer: "Yes, you can easily migrate your existing Qdrant OSS deployment to Qdrant Cloud. We provide a migration tool and documentation to help you transition smoothly."
  - question: How Do I Choose Between Free Tier and Standard Tier?
    answer: "The Free Tier is ideal for testing and prototypes. It's limited to 1 GB RAM and 4 GB disk, without high availability. Choose the Standard Tier for workloads that require dedicated clusters, higher availability, and advanced features."
  - question: "What's the Difference Between Managed, Hybrid, and Private Cloud?"
    answer: Managed Cloud is fully managed by Qdrant. Hybrid Cloud lets you bring your own infrastructure while using Qdrant's management plane. Private Cloud runs Qdrant in your own Kubernetes cluster, on premises or in your cloud, and can run fully air-gapped.
  - question: How Is Billing Calculated Month-to-Month?
    answer: "Billing is calculated based on actual resource usage during the billing period. You're charged for compute (vCPU), memory (GB), storage (GB) consumed by your clusters, and storage (GB) consumed by backups. Usage is billed hourly, and you can monitor it through the Qdrant Cloud dashboard."
  - question: Can I Pay Through AWS, Google Cloud, or Azure Marketplace?
    answer: "Yes. You can pay for paid clusters through [AWS Marketplace](https://aws.amazon.com/marketplace/pp/prodview-rtphb42tydtzg), [Google Cloud Marketplace](https://console.cloud.google.com/marketplace/product/qdrant-public/qdrant), or [Azure Marketplace](https://marketplace.microsoft.com/en-us/product/qdrantsolutionsgmbh1698769709989.qdrant-db). Usage is added to your existing cloud bill, and clusters you pay for this way run in that provider's regions. See [Billing & Payments](/documentation/cloud-pricing-payments/) for setup."
---
