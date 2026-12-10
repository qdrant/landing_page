---
# The tiers with the Managed / On-Premise toggle and the calculator line (conversion.ts pricingTiers).
# The calculator itself is on cloud.qdrant.io.
section: pricing-tiers
weight: 20
layout: grid
groups:
  - label: Managed
    tiers:
      - name: Free Tier
        price: Free forever
        description: For testing and prototypes
        features: [Single Node Cluster, "0.5 vCPU / 1 GB RAM / 4 GB disk", Free Cloud Inference on Selected Qdrant-Hosted Models]
        cta: { label: Start Free, href: "https://cloud.qdrant.io" }
      - name: Standard Tier
        price: Usage-based pricing
        description: For production workloads and scaling applications
        features:
          - Dedicated Resources
          - Flexible Vertical and Horizontal Scaling
          - Highly Available Setups
          - Backup & Disaster Recovery
          - Free Cloud Inference on All Qdrant-Hosted Models
          - "99.5% Uptime SLA"
        note: Subscribe on Marketplace.
        cta: { label: Deploy on Cloud, href: "https://cloud.qdrant.io" }
        highlight: true
      - name: Premium Tier
        price: Minimum spend required
        description: For enterprises with additional security and compliance needs
        features: [SSO, Private VPC Links, "99.9% Uptime SLA", Extra Support]
        cta: { label: Talk to Our Engineers, href: "/contact-us/" }
  - label: On-Premise
    tiers:
      - name: Hybrid Cloud
        description: "Run managed Qdrant clusters on your own infrastructure using your compute, network and storage."
        featureGroups:
          - label: "Best for:"
            items: [Local Data Residency, Regulated Workloads, Easy Operations in Your Own Cloud]
          - label: "Benefits:"
            items: [Data Stays in Your Network, Fully Managed Through Qdrant Cloud, Production-Grade Uptime]
        cta: { label: Talk to Our Engineers, href: "/contact-us/" }
        highlight: true
      - name: Private Cloud
        description: "Dedicated, isolated deployment for strict security or compliance needs."
        featureGroups:
          - { label: "Best for:", items: [Large Enterprises, Sensitive Workloads, Air-Gapped Setups] }
          - { label: "Benefits:", items: [Custom SLAs, Full Isolation] }
        cta: { label: Talk to Our Engineers, href: "/contact-us/" }
        highlight: true
calculator:
  text: Not sure how large your cluster needs to be?
  prefix: Try our
  link: { label: Pricing Calculator, href: "https://cloud.qdrant.io/calculator" }
---
