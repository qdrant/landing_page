---
# How to choose a deployment, the same block on each Deploy page (the kit's deployChooser, a proposal, PMM Dec 1 copy
# review; on Private Cloud first, 2026-12-09).
section: feature-grid
weight: 60
columns: 3
appearance: cards
marker: icon
tones: mixed
header:
  title: Qdrant Deploys Anywhere
  description: Every option runs the same Qdrant engine, so you can move between them as your needs change.
items:
  - icon: git-branch
    title: Open Source Engine
    text: Run Qdrant yourself from the Apache 2.0 Docker image or source, and own every part of operations.
    link: { label: Read the Quickstart, href: /documentation/quickstart/ }
  - icon: cloud
    title: Managed Cloud
    text: Let Qdrant run your clusters on AWS, GCP, or Azure, starting with a free cluster.
    link: { label: Explore Managed Cloud, href: /cloud/ }
  - icon: layers
    title: Hybrid Cloud
    text: Keep data in your own Kubernetes cluster and manage it from the Qdrant Cloud Console.
    link: { label: Explore Hybrid Cloud, href: /hybrid-cloud/ }
  - icon: shield-check
    title: Private Cloud
    text: Run Qdrant air-gapped in your Kubernetes cluster and manage it through the Kubernetes API.
    link: { label: Explore Private Cloud, href: /private-cloud/ }
  - icon: cpu
    title: Edge (Beta)
    text: Embed vector search in your application on robots, phones, and other devices, and sync with a server when you choose.
    link: { label: Explore Qdrant Edge, href: /edge/ }
---
