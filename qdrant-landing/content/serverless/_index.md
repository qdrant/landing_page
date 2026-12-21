---
# The Qdrant Serverless page on the marketing design, at /serverless/. It follows the brand kit's web/pages/serverless.tsx, with its copy word for word from the kit's
# web/content/serverless.ts, platform.ts (serverlessFit), and conversion.ts (serverless). The waitlist is the site's
# HubSpot form's fields in the kit's look, not wired (as the kit's).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Serverless
description: Run vector search on Qdrant Cloud without clusters or capacity planning. Create a collection, load vectors, and search with usage-based pricing and the same Qdrant API. Join the waitlist.
keywords: [serverless vector search, Qdrant Serverless, usage-based vector search, serverless AI search, managed vector search, managed vector database, serverless vector database]
type: marketing/serverless
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
