---
section: feature-tabs
weight: 90
layout: top
header:
  title: Engineered for Builders
  description: Intuitive APIs and built-in tools — crafted for developers who demand more.
items:
  - title: Developer friendly APIs
    text: Start with a single API call — scale to advanced control over HNSW, hybrid fusion, reranking, and multi-vector retrieval, all via REST, gRPC, or official clients (Python, JavaScript, etc.).
    link: { label: Explore the API Docs, href: "https://api.qdrant.tech/api-reference" }
    visual:
      name: code-panel
      title: search.py
      code: |
        from qdrant_client import QdrantClient

        client = QdrantClient(url="http://localhost:6333")

        search_result = client.query_points(
            collection_name="test_collection",
            query=[0.2, 0.1, 0.9, 0.7],
            with_payload=False,
            limit=3,
        ).points
  - title: Built-In Web UI & Visualizations
    text: Explore collections, test vector and metadata queries, apply filters, and inspect results — all from a clean visual interface.
    link: { label: Try Web UI, href: /documentation/web-ui/ }
    # The Web UI has its own browser window, so no frame around it.
    visual: { name: web-ui }
    visualFrame: none
  - title: Native Cloud Inference
    text: Generate text and image embeddings and run vector search in Qdrant Cloud — no separate pipeline or infrastructure needed.
    link: { label: Learn More About Inference, href: /cloud-inference/ }
    visual: { name: diagram, diagram: inference, width: 720, aspect: "16 / 10" }
---
