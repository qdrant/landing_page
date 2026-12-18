---
title: Search
short_description: "Run similarity, hybrid, and multimodal search in Qdrant with filters, multi-stage pipelines, and relevance tuning."
description: "Search Qdrant with similarity, hybrid, and multimodal queries — apply payload filters, combine query stages, and tune relevance and latency for production AI."
weight: 210
partition: develop
# Hugo serves /documentation/search/ as the alias page of search/search.md, so
# the sidebar links straight to that first page.
is_empty: true
outputs: [html, rss]
sitemap:
  disable: true
---

# Search

Explore Qdrant's search capabilities, from basic similarity search to advanced hybrid and multimodal queries. These pages cover how to find relevant results, apply filters, combine query types, and tune search quality and latency.

## Search

[Search](/documentation/search/search/) describes similarity search — finding points whose vectors are closest to a query vector in the configured vector space.

## Filtering

[Filtering](/documentation/search/filtering/) lets you narrow results using payload conditions, combining database-style clauses with vector search for precise retrieval.

## Hybrid Queries

[Hybrid Queries](/documentation/search/hybrid-queries/) combine multiple queries or execute them in stages, enabling fusion of dense and sparse results and complex re-ranking pipelines.

## Explore

[Explore](/documentation/search/explore/) covers discovery APIs such as recommendations and random sampling for browsing and navigating collections.

## Text Search

[Text Search](/documentation/search/text-search/) explains Qdrant's built-in full-text search capabilities and how to combine them with vector search.

## Search Relevance

[Search Relevance](/documentation/search/search-relevance/) describes techniques to improve result ranking beyond raw vector similarity, including score boosting and re-ranking strategies.

## Low-Latency Search

[Low-Latency Search](/documentation/search/low-latency-search/) covers configuration and design patterns for achieving the fastest possible query response times.
