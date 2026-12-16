---
# Retired at the website relaunch: static/_redirects sends this URL elsewhere, so it stays out of sitemap.xml and llms.txt.
sitemapExclude: true
title: Vector Space Day SF 2026 Recap
type: marketing/vsd-recap
description: Watch session recordings, meet the speakers, and relive Vector Space Day 2026 in San Francisco.
url: /vector-space-day-sf-26-recap/
social_preview_image: /vsd/vsd-link-preview.jpg
event_name: Vector Space Day SF 2026
start: "2026-06-11T08:30:00-07:00"
end: "2026-06-11T18:00:00-07:00"
location:
  name: The Midway
  streetAddress: 900 Marin St
  addressLocality: San Francisco
  addressRegion: CA
  postalCode: "94124"
  addressCountry: US
seo_schema_json:
  - schema/organization-schema.json
  - schema/event-schema.json
build:
  render: always
cascade:
  - type: marketing/vsd-recap
  - build:
      list: local
      publishResources: false
      render: never
---
