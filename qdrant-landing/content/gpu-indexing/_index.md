---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: GPU Indexing | Build Vector Indexes Up to 4x Faster on Qdrant Cloud
type: marketing/gpu-indexing
description: GPU accelerates HNSW index construction as your data is indexed, built for sustained high write load, bulk loads, and re-embeds. Available on Qdrant Cloud AWS clusters with 16 GiB RAM or more, with queries always on CPU.
build:
  render: always
cascade:
  - type: marketing/gpu-indexing
  - build:
      list: local
      publishResources: false
      render: never
---
