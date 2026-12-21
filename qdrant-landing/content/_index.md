---
# The Home page on the marketing design. It follows the brand kit's web/pages/home.tsx, with its copy word for word
# from the kit's web/content (site.ts, sections.ts, conversion.ts, home.ts). The title and description are the old home
# page's (the site's, config.toml).
#
# It has no `type`: a type here would reach every page without one (the documentation). Its template is
# themes/qdrant-2024/layouts/index.html, the marketing shell around these sections.
#
# Its sections are the files in content/page-sections/home/ (`sectionsFrom`, since files at the site's root would
# be pages of their own), in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

# The use case and industry pages, removed at the relaunch: their URLs come here. (/rag/rag-evaluation-guide/ stays.)
aliases:
  - /use-cases/
  - /solutions/
  - /rag/
  - /recommendations/
  - /advanced-search/
  - /data-analysis-anomaly-detection/
  - /ai-agents/
  - /e-commerce/
  - /legal-tech/
  - /hospitality-and-travel/
  - /hr-tech/
  - /healthcare/
title: Qdrant - Vector Search Engine
description: Qdrant is an Open-Source Vector Search Engine written in Rust. It provides fast and scalable vector similarity search service with convenient API.
sectionsFrom: /page-sections/home

# The announcement bar above the navbar (partials/marketing/sections/announcement-bar.html). It has no schedule:
# it shows from the deploy until this block is replaced or removed. The tag's badge stands where the text names it.
announcement:
  tag: "1.21"
  text: "Qdrant 1.21: faster indexing, approximate sparse search, and more."
  link: { label: Release blog, href: "https://qdrant.tech/blog/qdrant-1.21.x/" }
---
