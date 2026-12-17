---
# The page the application on /qdrant-for-startups/ leads to, on the marketing design. It replaces HubSpot's
# thank-you page (try.qdrant.tech/typ-startup-prorgram). Its review time is the program FAQ's, its benchmark results
# are the ANN benchmarks' on /benchmarks/ (the old page's figures were from an earlier run), and its marketplace links
# and free tier are the site's (2026-12-17).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

title: Application Received
description: Thank you for applying to Qdrant for Startups.
# A thank-you page: kept out of search as the security incident pages are (sitemapExclude adds a robots noindex tag
# and leaves the page out of the sitemap and llms.txt).
sitemapExclude: true
type: marketing/qdrant-for-startups-confirmation
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
