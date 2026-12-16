---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: "AI Agents with Qdrant"
type: marketing/ai-agents
description: "AI agents powered by Qdrant leverage advanced vector search to access and retrieve high-dimensional data in real-time, enabling intelligent, Agentic-RAG driven, multi-step decision-making across dynamic environments."
build:
  render: always
cascade:
- type: marketing/ai-agents
- build:
    list: local
    publishResources: false
    render: never
---
