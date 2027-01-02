---
# The six demos, in the kit's order, each a demo card: its screenshot, line, category (the tag), and GitHub link.
section: filterable-index
weight: 20
label: Qdrant Demos
filterTitle: Filter and Sort
searchPlaceholder: Search demos...
clearLabel: Clear Filters
countLabel: [demo, demos]
groups:
- id: category
  label: Categories
  options: [Anomaly Detection, Classification, Code Search, Hybrid Search, Recommendations]
items:
- name: E-Commerce Search
  title: E-Commerce Search
  href: https://ecommerce-search.demos.qdrant.tech/
  image: /img/demos/demo-4.png
  text: Hybrid search, personalization, recommendations, and merchandising across a catalog of 5.7M+ products.
  tag: Hybrid Search
  github: https://github.com/qdrant-labs/demo-ecommerce-search
  facets: { category: [Hybrid Search] }
- name: Fraud Detection
  title: Fraud Detection
  href: https://fraud-detection.demos.qdrant.tech
  image: /img/demos/demo-5.png
  text: Score every charge against that customer's own history, with evidence behind every fraud alert.
  tag: Anomaly Detection
  github: https://github.com/qdrant-labs/demo-fraud-detection
  facets: { category: [Anomaly Detection] }
- name: Startup Discovery
  title: Startup Discovery
  href: https://demo.qdrant.tech/
  image: /img/demos/demo-0.png
  text: Compare semantic, keyword, and hybrid search over startup profiles, with metadata filters on every query.
  tag: Hybrid Search
  github: https://github.com/qdrant/qdrant_demo
  facets: { category: [Hybrid Search] }
- name: Product Categorization
  title: Product Categorization
  href: https://categories.qdrant.tech/
  image: /img/demos/demo-2.png
  text: Categorize products automatically as semantic search groups similar descriptions, even when wording differs.
  tag: Classification
  github: https://github.com/qdrant/goods_categorization_demo
  facets: { category: [Classification] }
- name: Food Discovery
  title: Food Discovery
  href: https://food-discovery.qdrant.tech/
  image: /img/demos/demo-1.png
  text: Find foods by taste and meaning, with recommendations that adapt to your likes and skips.
  tag: Recommendations
  github: https://github.com/qdrant/demo-food-discovery
  facets: { category: [Recommendations] }
- name: Semantic Code Search
  title: Semantic Code Search
  href: https://code-search.qdrant.tech/
  image: /img/demos/demo-3.png
  text: Search the Qdrant codebase by describing what the code does, using MiniLM and UniXcoder embeddings.
  tag: Code Search
  github: https://github.com/qdrant/demo-code-search
  facets: { category: [Code Search] }
---
