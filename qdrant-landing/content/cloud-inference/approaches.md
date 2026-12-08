---
label: Cloud Inference Approaches
title: Pick the Model That Matches the Quality and Speed You Need
description: >-
  <strong>Inference speeds vary by model size and type.</strong> Hosted models carry no
  token charges, so choose for quality and speed. Larger models, such as
  mxbai-embed-large-v1, embed more slowly than all-MiniLM-L6-v2. You can read more about
  <a href="/documentation/search-design/choose-embedding-model/">choosing an embedding model</a>,
  or contact us to talk through sizing.
button:
  text: Talk Through Sizing With Our Team
  url: /contact-us/
tables:
  - id: cloud-inference-approaches
    featureCellWidth: 17rem
    cols:
      - id: managedCloud
        name: Managed Cloud
        highlight: false
        bold: false
        icon:
          src: /icons/outline/cloud-managed-violet.svg
          alt: Managed cloud
      - id: hybridCloud
        name: Hybrid Cloud
        highlight: false
        bold: false
        icon:
          src: /icons/outline/cloud-hybrid-blue.svg
          alt: Hybrid cloud
      - id: privateCloudOss
        name: Private Cloud/OSS
        highlight: false
        bold: false
        icon:
          src: /icons/outline/cloud-private-teal.svg
          alt: Private cloud
    features:
      - name: Qdrant-hosted embedding models
        managedCloud: "Available: automatically enabled on new clusters"
        hybridCloud: Not available
        privateCloudOss: Not available
      - name: In-cluster proxy to externally hosted models
        managedCloud: Available
        hybridCloud: Not available
        privateCloudOss: Not available
      - name: In-cluster BM25
        managedCloud: Available
        hybridCloud: Available
        privateCloudOss: Available
sitemapExclude: true
---
