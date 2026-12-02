---
# The blog's index on the marketing-26 design, previewed at /marketing-26/blog/ (outside production) until all
# marketing-26 pages move to their real URLs together. It follows the brand kit's web/pages/blog.tsx: the page opens
# on its posts under the kit's heading, with the search beside it, and no header band or newsletter (the footer has
# the sign-up). The posts are the site's own, read from /blog and listed as the live blog lists them
# (sections/blog-grid.html), with their old preview images.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Blog
description: A place to learn how to become an expert traveler through vector space. Subscribe and we will update you on features and news.
type: marketing-26/blog
outputs: [html, markdown]
noindex: true
sitemapExclude: true
sitemap: { disable: true }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
