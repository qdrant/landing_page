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
  footerLink:
    text: See Managed Cloud prices for every package and region
    url: /pricing/managed-cloud/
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
# A tab with `serverless` instead of `tiers` renders one wide panel, in
# partials/marketing/pricing/qdrant-pricing-serverless.html.
- id: serverless
  label: Serverless
  active: false
  serverless:
    title: Qdrant Serverless
    badge: Beta
    tagline: Vector Search on S3 Object Storage. No Capacity Planning.
    choices:
    - title: Choose Serverless
      subtitle: When Data and Traffic Are Hard to Predict
      items:
      - Large multi-tenant applications with many tenants of different sizes. Use one collection per tenant, with no per-tenant capacity planning.
      - Low or bursty search traffic that doesn't justify a cluster sized for the busiest hour.
      - Data volumes that grow and shrink all the time, without resizing nodes or planning storage.
      - Teams that don't want to tune indexes or quantization. Pick one precision tier per vector.
    - title: Choose Dedicated Clusters
      subtitle: When You Need Control and Low Latency
      items:
      - Larger single-tenant workloads, especially where low latency is critical.
      - "A choice of where it runs: AWS, Google Cloud, or Azure, or on-premises with Hybrid Cloud or Private Cloud."
      - Fine control over HNSW, quantization, storage, and the Qdrant version.
      - "Enterprise features: backups, audit logs, private links, customer-managed keys, and update or delete by filter."
    pricing:
      title: Usage-Based Pricing
      items:
      - label: Storage
        price: $0.33
        unit: per GB-month
      - label: Cached reads
        price: $0.0003
        unit: per GB
      - label: Cold reads
        price: $0.0017
        unit: per GB
      - label: Update data
        price: $0.27
        unit: per GB
      - label: Update indexed data
        price: $0.46
        unit: per GB
      - label: Update requests
        price: $0.048
        unit: per 1,000 requests
      - label: Egress
        price: $0.05
        unit: per GB
      offer:
        title: $20 Free
        text: Serverless usage every month during the beta.
    note: Qdrant Serverless is in beta. Features, limits, and pricing may change before general availability.
    cta:
      text: Talk to Our Engineers
      url: /contact-us/
      style: contained
sitemapExclude: true
---
