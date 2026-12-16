---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: "Recommendation Engines: Personalization & Data Handling"
type: marketing/recommendations
description: "Leverage personalized content suggestions, powered by efficient data retrieval and advanced indexing methods."
build:
  render: always
cascade:
- type: marketing/recommendations
- build:
    list: local
    publishResources: false
    render: never
---
