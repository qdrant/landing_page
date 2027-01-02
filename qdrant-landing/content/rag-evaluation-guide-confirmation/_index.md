---
# The page the form on /rag/rag-evaluation-guide/ leads to, on the marketing design, with the guide's paid
# landing page shell. It replaces HubSpot's thank-you page (try.qdrant.tech/typ-rag-guide): the guide's PDF (on
# HubSpot's file storage, as before) and what it covers, in the landing page's words.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

title: RAG Evaluation Guide
description: Your copy of Best Practices in RAG Evaluation.
# A thank-you page: kept out of search as the security incident pages are (sitemapExclude adds a robots noindex tag
# and leaves the page out of the sitemap and llms.txt).
sitemapExclude: true
type: marketing/rag-evaluation-guide-confirmation
outputs: [html, markdown]
url: /rag/rag-evaluation-guide-confirmation/
navbar: { paid: true, start: { label: Read the Guide, href: "https://try.qdrant.tech/hubfs/RAG-Evaluation-Ebook_july2025.pdf" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
