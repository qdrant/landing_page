---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: "RAG Use Case: Advanced Vector Search for AI Applications"
type: marketing/retrieval-augmented-generation
description: "Learn how Qdrant's advanced vector search enhances Retrieval-Augmented Generation (RAG) AI applications, offering scalable and efficient solutions."
url: rag
build:
  render: always
cascade:
- type: marketing/retrieval-augmented-generation
- build:
    list: local
    publishResources: false
    render: never
---
