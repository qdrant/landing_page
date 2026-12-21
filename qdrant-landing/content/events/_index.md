---
# The Events page on the marketing design, at /events/. It follows the brand kit's web/pages/events.tsx, with its
# copy word for word from the kit's web/content/events.ts (qdrant.tech's /events/, read 2026-12-02): the header, the
# upcoming and past events, then the newsletter sign-up (the site's HubSpot form).
#
# Its sections are the files in content/page-sections/events/ (`sectionsFrom`, since this folder holds the event
# files), in the order of their weights (partials/marketing/lib/page-sections.html). Each one's `section` names
# its partial (partials/marketing/sections/<section>.html), and the rest of its front matter is that section's
# params. The event files keep their own type and are never pages of their own.

title: Events
type: marketing/events
description: "Upcoming Qdrant webinars, meetups, workshops, and conferences. See where to meet the team and learn vector search in practice."
sectionsFrom: /page-sections/events
outputs: [html, markdown]
cascade:
  - type: marketing/events
  - target: { kind: page }
    build: { list: local, render: never, publishResources: false }
aliases:
  - /vector-space-day-sf-26/agenda/
  - /vector-space-day-sf-26/
  - /vector-space-day-sf-26-recap/
---
