---
section: faq
weight: 60
layout: split
header:
  title: Common Questions
items:
  - question: How do I get started with Qdrant Cloud?
    answer: Sign up, add a credit card on the Billing Details screen, and create a free cluster with one node and 1 GB of RAM. Free clusters stay free.
  - question: Does Qdrant support keyword search on metadata fields, the way Elasticsearch does?
    answer: Yes. A full-text index with BM25 scoring ranks keyword matches on any payload field, and a hybrid query fuses them with vector results.
  - question: How do I run semantic search on text I already store?
    answer: Cloud Inference embeds your text server-side at upsert and at query time, so a semantic search query is one request with the text in it.
  - question: What happens to memory when I filter on many fields?
    answer: Index the fields that limit the result set the most first; payload indexes take memory and disk only for the fields you index.
---
