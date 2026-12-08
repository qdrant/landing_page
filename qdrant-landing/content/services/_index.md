---
# The Services page on the marketing-26 design, at /services/. It follows the brand kit's web/pages/services.tsx,
# with its copy word for word from the kit's web/content/services.ts and conversion.ts (countries); partner logos are
# ids in the kit's web/content/brand-logos.ts. The project form is the old page's HubSpot form (ffd8cecd-...).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Qdrant Services | Implementation Partners for Vector Search and AI
description: Get help building search, RAG, AI agents, recommendation, and anomaly detection on Qdrant. Tell us about your project and we will match you with a certified implementation partner.
keywords: Qdrant services, vector search implementation, RAG implementation partner, AI agent development, Qdrant consulting, Qdrant partners, vector database implementation services
type: marketing-26/services
outputs: [html, markdown]
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
