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
  - question: How Does Qdrant Cloud Pricing Work
    answer: "Qdrant Cloud pricing is based on resource usage, if you have a bigger cluster, you pay for more. The free tier includes 1GB RAM and 4GB disk storage, upgrading will get you a dedicated cluster."
  - question: Can I Migrate from OSS to Qdrant Cloud?
    answer: "Yes, you can easily migrate your existing Qdrant OSS deployment to Qdrant Cloud. We provide a migration tool and documentation to help you transition smoothly."
  - question: How Do I Choose Between Free Tier and Standard Tier?
    answer: "The Free Tier is ideal for testing, and prototypes being limited to 1GB RAM and 4GB disk without high availability. Choose the Standard Tier for workloads that require dedicated clusters, higher availability, and advanced features."
  - question: "What's the Difference Between Managed, Hybrid, and Private Cloud?"
    answer: Managed Cloud is fully managed by Qdrant. Hybrid Cloud lets you bring your own infrastructure while using Qdrant's management plane. Private Cloud gives you complete control with on-premise deployment.
  - question: How Is Billing Calculated Month-to-Month?
    answer: "Billing is calculated based on actual resource usage during the billing period. You're charged for compute (vCPU), memory (GB), storage (GB) consumed by your clusters, storage (GB) consumed by backups, and used inference tokens of paid models. Usage is billed hourly, and you can monitor it through the Qdrant Cloud dashboard."
---
