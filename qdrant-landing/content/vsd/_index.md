---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: Vector Space Day
type: marketing/vsd
description: Vector Space Day
url: /vector-space-day-sf-26/
social_preview_image: /vsd/vsd-link-preview.jpg
build:
  render: always
cascade:
  - type: marketing/vsd
  - build:
      list: local
      publishResources: false
      render: never
---

