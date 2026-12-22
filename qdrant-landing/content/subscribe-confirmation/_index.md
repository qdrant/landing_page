---
# The page the sign-up on /subscribe/ leads to, on the marketing design. It follows the brand kit's
# web/pages/subscribe.tsx (SubscribeConfirmationPage), with its copy word for word from the kit's
# web/content/subscribe.ts: the thank-you page's copy (try.qdrant.tech/subscribed-typ) and
# Try Qdrant. The kit's five reading picks are left out (2026-12-17, on request).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

title: Subscribe
description: Subscribe
# A thank-you page: kept out of search as the security incident pages are (sitemapExclude adds a robots noindex tag
# and leaves the page out of the sitemap and llms.txt).
sitemapExclude: true
type: marketing/subscribe-confirmation
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
