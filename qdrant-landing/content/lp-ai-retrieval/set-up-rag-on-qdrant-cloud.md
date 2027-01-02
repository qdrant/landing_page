---
section: steps
weight: 60
layout: row
header:
  title: Set Up RAG on Qdrant Cloud
steps:
  - title: Create a free cluster.
    icon: layers
    text: Sign up for Qdrant Cloud and create a free cluster in the Console.
  - title: Load your chunks.
    icon: puzzle
    text: Split your documents with the chunking strategy for RAG that fits them. Embed the chunks with the model you choose, and store each one with the payload fields you want to filter on.
  - title: Connect your framework.
    icon: shield-check
    text: Point LangChain, LlamaIndex, or Haystack at the collection and retrieve context for each prompt.
---
