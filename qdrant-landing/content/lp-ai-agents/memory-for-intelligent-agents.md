---
section: feature-rows
weight: 20
rows:
  - tag: Memory for intelligent agents
    title: Give Your AI Agents Accurate Memory Across Every Session
    text: A memory layer lets an agent pick up where its last session ended and reason over the right context at every step. Qdrant gives you long-term memory for AI agents with fast, accurate retrieval even under heavy filters, so memory keeps up with the agent.
    points:
      - label: Persistent AI agent memory across sessions.
        text: Qdrant stores and indexes your vectors, so an agent's knowledge survives restarts and stays available across runs, users, and sessions.
      - label: Narrow memory to exactly what the agent needs.
        text: Qdrant applies payload filters inside the HNSW search, so an agent can scope memory to one user, project, or time window and still get fast, accurate results.
      - label: Keep each tenant's memory separate.
        text: Use multitenancy to give every user or agent its own slice of memory inside one collection.
    visual:
      name: diagram
      diagram: styled/agent-memory
      width: 720
      aspect: 16 / 9
---
