---
section: feature-rows
weight: 30
rows:
  - tag: Deployment
    title: Run the Same Engine on Your Servers or on Qdrant Cloud
    text: The engine behind Qdrant Cloud is the open source engine you can download. Pick where it runs today, and move your collections later as your needs change.
    points:
      - label: Self-host with Docker or Kubernetes.
        text: Run Qdrant with Docker, Docker Compose, or on Kubernetes. Turn on API keys and TLS before production.
      - label: Let Qdrant Cloud run it for you.
        text: The same engine as a managed service on AWS, GCP, or Azure, with a free tier, zero-downtime rolling upgrades on multi-node clusters, and automatic shard rebalancing.
      - label: Build locally, then ship to Cloud.
        text: Develop against Qdrant in Docker, then point the same client code at a Qdrant Cloud cluster URL and API key.
    visual:
      name: diagram
      diagram: styled/deploy-targets
      aspect: 552 / 420
---
