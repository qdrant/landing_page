---
# The Changelog on the marketing-26 design, at /changelog/. It follows the brand kit's web/pages/changelog.tsx, with its
# copy word for word from the kit's web/content/changelog.ts (the header, every entry, the products, the empty state, the
# closing call to action), which read the old page (qdrant.tech's /changelog/, 2026-12-02). New releases go first in
# feed.md, which says how.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Changelog
type: marketing-26/changelog
short_description: "Release notes for Qdrant Vector Search and Qdrant Cloud, newest first."
description: "Release history for Qdrant Vector Search and Qdrant Cloud: new features, performance improvements, and fixes, newest first."
keywords: qdrant changelog, qdrant release notes, qdrant cloud changelog, private cloud changelog, vector search releases
outputs: [html, markdown]
cascade:
  - type: marketing-26/changelog
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
