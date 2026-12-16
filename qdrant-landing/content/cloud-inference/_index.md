---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: Qdrant Cloud Inference | Free Hosted Embeddings for Hybrid Search
type: marketing/cloud-inference
description: Generate dense, sparse, and multivector embeddings on Qdrant Cloud at no token cost, then search them in the same request.
build:
  render: always
cascade:
- type: marketing/cloud-inference
- build:
    list: local
    publishResources: false
    render: never
---
