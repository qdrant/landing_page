---
section: faq
weight: 70
layout: split
header:
  title: Common Questions
items:
  - question: How do I get started with Qdrant Cloud?
    answer: A free Qdrant Cloud cluster has 1 GB RAM, 0.5 vCPU, 4 GB disk, and one node, enough for about 1 M vectors of 768 dimensions. Move to a Standard cluster when you need dedicated resources, multi-node high availability, backups, and SLAs.
  - question: Does Qdrant use an IVF index?
    answer: Qdrant, an open source engine written in Rust, uses HNSW as its dense vector index, so you tune one graph with m, ef_construct, and hnsw_ef, and payload indexes add filter-aware links to it.
  - question: When should I create payload indexes?
    answer: Before you upload data. Qdrant adds filter-aware links for the payload indexes that exist when the graph is built. A payload index added later needs an HNSW rebuild.
---
