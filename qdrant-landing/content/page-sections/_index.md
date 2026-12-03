---
# The section files of marketing-26 pages whose own folder can't hold them (partials/marketing-26/lib/page-sections.html,
# `sectionsFrom`): the home page, whose folder is the site's root, and the blog, whose folder holds the posts. One
# folder per page, one front-matter-only file per section. Never published, never listed elsewhere.
title: Page sections
build: { list: never, render: never, publishResources: false }
cascade:
  - target: { kind: section }
    build: { list: never, render: never, publishResources: false }
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
