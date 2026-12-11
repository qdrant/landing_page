---
section: feature-grid
weight: 30
header:
  kicker: Agentic retrieval
  title: Let Autonomous AI Systems Adapt Retrieval at Query Time
  description: In agentic RAG, the agent decides what to retrieve at each step. It might start with dense search, switch to hybrid search, tighten a filter, or re-weight scores based on what the last step returned. Qdrant exposes each retrieval primitive so a retrieval agent can combine them per query.
items:
  - title: Combine hybrid search and filters in one query.
    text: Hybrid search pairs semantic matching with keyword matching, and re-ranking improves the final order.
    icon: funnel
  - title: Run late-interaction models such as ColBERT.
    text: Multi-vector support lets a retrieval agent use token-level models for higher precision.
    icon: layers
columns: 2
appearance: cards
marker: icon
---
