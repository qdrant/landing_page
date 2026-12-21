---
# The page the form on /contact-us/ leads to, on the marketing design. It replaces HubSpot's thank-you page
# (try.qdrant.tech/typ-contact-us), with its copy. HubSpot's three reading picks are left out (2026-12-17, on
# request).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

title: Thank You
description: Thank you for contacting Qdrant.
# A thank-you page: kept out of search as the security incident pages are (sitemapExclude adds a robots noindex tag
# and leaves the page out of the sitemap and llms.txt).
sitemapExclude: true
type: marketing/contact-us-confirmation
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
