---
section: feature-rows
weight: 20
rows:
  - tag: AI system design
    title: Better Retrieval Gives Your AI App Better Answers
    text: Answer quality starts with retrieval. When the AI data layer returns the right context, the LLM has what it needs to answer well. Good AI system design treats retrieval as a first-class part of the architecture.
    points:
      - label: Plug retrieval into AI workflow orchestration.
        text: Qdrant integrates with CrewAI, LlamaIndex, Haystack, LangChain, and AutoGen, so you can run retrieval as a step inside your agent loops and orchestrated workflows.
      - label: Design your payload schema with your application.
        text: Store metadata next to each vector and filter on it at query time. Consistent payload fields keep filtering and ranking stable as retrieval requirements change.
      - label: Combine retrieval primitives at query time.
        text: Mix dense vectors, sparse vectors, metadata filters, and multi-vector representations in one query, with explicit control over the relevance, latency, and cost of each.
    visual:
      name: diagram
      diagram: styled/rag
      width: 720
      aspect: 16 / 9
---
