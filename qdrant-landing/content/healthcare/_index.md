---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: Healthcare AI & MedTech
type: marketing/healthcare
description: Discover how Qdrant's vector search technology powers healthcare AI applications, clinical copilots, and multimodal medical search with high-performance retrieval at scale.
build:
  render: always
cascade:
  - type: marketing/healthcare
  - build:
      list: local
      publishResources: false
      render: never
---
