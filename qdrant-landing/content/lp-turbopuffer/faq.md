---
section: faq
weight: 60
layout: split
header:
  title: Common Questions
items:
  - question: How do I get started with Qdrant Cloud?
    answer: Sign up, add a credit card on the Billing Details screen, and create a free cluster with one node and 1 GB of RAM. Free clusters stay free.
  - question: Does latency change after a collection sits idle?
    answer: "Latency is the same after an idle hour as under load: the index and the quantized vectors stay in RAM on your running nodes."
  - question: Can I filter by tenant inside one collection?
    answer: Yes. A keyword payload index with is_tenant set to true gives each tenant its own sub-index, and a filter on that field selects the tenant.
  - question: Can I run this inside my own cloud account?
    answer: Yes. Hybrid Cloud runs Qdrant Cloud management on your infrastructure and Private Cloud keeps every component in your own environment, for enterprise AI retrieval under your own controls.
  - question: What do teams weigh when they look at turbopuffer alternatives?
    answer: Latency after idle time, filtering inside the search, and where the data runs; each section above covers one of them.
  - question: How do I move my namespaces over from turbopuffer?
    answer: Export each namespace's vectors with their attributes and upsert them as points with payload; the migration guide maps namespaces to collections and attributes to payload fields.
---
