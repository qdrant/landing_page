---
# The Subscribe page on the marketing-26 design, at /subscribe/. It follows the brand kit's web/pages/subscribe.tsx,
# with its copy word for word from the kit's web/content/subscribe.ts: the sign-up's title and line beside its
# one-field form, set as the contact section, with the Space pattern in place of the old page's astronaut image. The
# form is the site's HubSpot newsletter form (049d96c6-...), which the kit names; it leads to /subscribe-confirmation/.
#
# Its sections are the other files in this folder, in the order of their weights
# (partials/marketing-26/lib/page-sections.html). Each one's `section` names its partial
# (partials/marketing-26/sections/<section>.html), and the rest of its front matter is that section's params.

title: Subscribe
description: "Subscribe to the Qdrant newsletter for product news, technical articles, and upcoming webinars. About one email a month."
type: marketing-26/subscribe
outputs: [html, markdown]
# The page is the sign-up, so the footer leaves out its own: one sign-up at a time (the kit, design lead, 2026-12-09).
footer: { newsletter: false }
cascade:
  # The section files: listed only here, never pages of their own.
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
---
