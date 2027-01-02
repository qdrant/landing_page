---
section: faq
weight: 70
layout: split
header:
  title: Common Questions
items:
  - question: How do I get started with Qdrant Cloud?
    answer: A free Qdrant Cloud cluster has 1 GB RAM, 0.5 vCPU, 4 GB disk, and one node, enough for about 1 M vectors of 768 dimensions. Move to a Standard cluster when you need dedicated resources, multi-node high availability, backups, and SLAs.
  - question: What is generative search?
    answer: Generative search answers a query with text an LLM writes from retrieved results. The search step finds the passages, and the LLM turns them into an answer.
  - question: Which LLMs work with Qdrant?
    answer: Qdrant returns passages with their payloads over REST or gRPC, so you can send them to the model you choose through LangChain, LlamaIndex, Haystack, or your own code.
---
