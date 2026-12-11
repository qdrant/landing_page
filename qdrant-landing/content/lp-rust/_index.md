---
# The paid landing page /lp/rust/ on the marketing-26 design. It follows the brand kit's web/pages/lp.tsx, one
# template for every paid page, with its copy word for word from the kit's web/content/lp.ts ("rust"); generated
# from it, Lucide icon names in kebab case. The paid header: the navbar with no menus and one ask, Start Free.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html).

title: 'Looking for a Rust Database? Qdrant Is Written in Rust | Qdrant'
description: Looking for a Rust database? Qdrant is a vector search engine written in Rust, with an official Rust client. Start free on Qdrant Cloud.
keywords: [rust database, database written in rust, search engine rust, rust embedded database]
url: /lp/rust/
type: marketing-26/lp-rust
outputs: [html, markdown]
navbar: { paid: true, start: { label: "Start Free", href: "https://cloud.qdrant.io/signup" } }
footer: { variant: minimal }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
