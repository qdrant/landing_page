---
section: feature-grid
weight: 40
header:
  kicker: Workflow orchestration
  title: Add Ingestion and Search Steps to Your Workflows
  description: Your AI data pipeline already runs on a scheduler or a workflow builder. Add Qdrant as a step, and the run that generates new embeddings can also upsert and search them.
items:
  - title: Schedule ingestion in Apache Airflow.
    text: Install the official Qdrant provider and use its QdrantIngestOperator to upload vectors, IDs, and payloads from any DAG.
    icon: layers
  - title: Query Qdrant from n8n and Make.
    text: Use the official Qdrant node for n8n to manage collections, upsert points, and search for similar vectors, or add the Qdrant app to your Make (make.com) scenarios.
    icon: binary
columns: 2
appearance: cards
marker: icon
---
