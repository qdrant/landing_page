---
tabs:
- id: managed
  label: Managed
  active: true
  tiers:
  - id: free
    title: Free Tier
    pricing: Free forever
    pricingNote: (No credit card required)
    target: For testing, and prototypes
    features:
    - Single Node Cluster
    - 0.5 vCPU / 1GB RAM/ 4 GB Disk.
    - Free Cloud Inference on All Qdrant-Hosted Models
    cta:
      text: Start Free
      url: https://cloud.qdrant.io
      style: outlined
  - id: paid
    title: Standard Tier
    pricing: Usage-based pricing
    target: For production workloads and scaling applications
    features:
    - Dedicated Resources
    - Flexible Vertical and Horizontal Scaling
    - Highly Available Setups
    - Backup & Disaster Recovery
    - Free Cloud Inference on All Qdrant-Hosted Models
    - 99.5% Uptime SLA
    marketplace:
      label: Subscribe on Marketplace.
      logos:
      - name: AWS
        icon: aws
#       path: "themes/qdrant-2024/static/img/components/cloud-providers/" # optional, the example is a default path
      - name: Google Cloud
        icon: google-cloud
      - name: Azure
        icon: azure
    cta:
      text: Deploy on Cloud
      url: https://cloud.qdrant.io
      style: contained
  - id: premium
    title: Premium Tier
    pricing: Minimum spend required
    pricingNote: Committed Usage
    target: For enterprises with additional security and compliance needs
    features:
    - SSO
    - Private VPC Links
    - 99.9% Uptime SLA
    - Extra Support
    cta:
      text: Talk to Our Engineers
      url: /contact-us/
      style: outlined
- id: on-premise
  label: On-Premise
  active: false
  tiers:
  - id: hybrid-cloud
    title: Hybrid Cloud
    badge: true
    target: Run managed Qdrant clusters on your own infrastructure using your compute, network and storage.
    featureGroups:
    - label: "Best for:"
      items:
      - Local Data Residency
      - Regulated Workloads
      - Easy Operations in Your Own Cloud
    - label: "Benefits:"
      items:
      - Data Stays in Your Network
      - Fully Managed Through Qdrant Cloud
      - Production-Grade Uptime
    cta:
      text: Talk to Our Engineers
      url: /contact-us/
      style: contained
  - id: private-cloud
    title: Private Cloud
    badge: true
    target: "Dedicated, isolated deployment for strict security or compliance needs."
    featureGroups:
    - label: "Best for:"
      items:
      - Large Enterprises
      - Sensitive Workloads
      - Air-Gapped Setups
    - label: "Benefits:"
      items:
      - Custom SLAs
      - Full Isolation
    cta:
      text: Talk to Our Engineers
      url: /contact-us/
      style: contained
sitemapExclude: true
---
