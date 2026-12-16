---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: "Advanced Search Solutions: High-Performance Vector Search"
type: marketing/advanced-search
description: Explore how Qdrant's advanced search solutions enhance accuracy and user interaction depth across various industries, from e-commerce to healthcare.
build:
  render: always
cascade:
- type: marketing/advanced-search
- build:
    list: local
    publishResources: false
    render: never
---
