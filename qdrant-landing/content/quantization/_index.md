---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: 'Qdrant Quantization: Cut Vector Memory, Keep Recall'
type: marketing/quantization
description: Compress vectors with scalar, binary, product, or TurboQuant quantization. Keep compressed vectors in RAM, originals on disk, and recover recall with rescoring.
keywords: qdrant quantization, vector quantization, scalar quantization, binary quantization, product quantization, turboquant, rescoring, vector database memory
build:
  render: always
cascade:
  - type: marketing/quantization
  - build:
      list: local
      publishResources: false
      render: never
---
