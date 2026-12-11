---
# The RAG evaluation guide's landing page on the marketing-26 design, at /rag/rag-evaluation-guide/: a gated download.
# It follows the brand kit's web/pages/rag-evaluation-guide.tsx, with its copy word for word from the kit's
# web/content/rag-evaluation-guide.ts; Lucide icon names in kebab case. The paid header: the navbar with no menus and
# one ask, the download. The form is the old page's HubSpot form (a0975b6c-...).
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: RAG Evaluation guide
description: RAG Evaluation guide
url: /rag/rag-evaluation-guide/
type: marketing-26/rag-evaluation-guide
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Download the Guide", href: "#form" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
