---
section: hero
weight: 10
layout: split
# No pattern behind it (the kit's home, heroPattern ""), and from lg 40px above the content and 72px under it, so the
# customer logos come up into the first screen.
pattern: []
close: true
# Not the kit's title ("Vector Search in the Shape You Want"): the site's own, 2026-12-16. Keep it on kit updates.
title: Vector Search for Any Workload
description: Tune speed, accuracy, and cost for each workload, and deploy Qdrant anywhere.
primary: { label: Start Free, href: "https://cloud.qdrant.io/signup" }
secondary: { label: Talk to Our Team, href: /contact-us/ }
snippet:
  label: Give this to your agent
  # The copied text is the body of content/documentation/headless/prompts/start-building.md.
  prompt: start-building
  agents: [claude, codex, cursor]
# A light that runs around the prompt's edge (the kit's beam="prompt").
beam: prompt
# The stars and downloads are live (js/live-count.js); these labels show until the numbers are known.
trust:
  - { label: 35k+ GitHub Stars, icon: star, live: github-stars }
  - { label: 440M+ Downloads, icon: download, live: downloads }
  - { label: Written in Rust, icon: cog }
  - { label: "SOC 2 Type II, HIPAA, and GDPR", icon: shield-check }
visual: { name: vector-planet }
visualFrame: none
---
