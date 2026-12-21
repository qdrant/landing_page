---
# Every advisory as a row of the resource list, compact: its status in the blue chip with its dot, its dates as the
# facts, the whole row linking to the advisory (the kit's securityAdvisories). Add a row here with each new advisory,
# with the status, dates, and title of its page.
section: resource-cards
weight: 20
layout: list
compact: true
header: { title: All Advisories }
items:
  - type: Investigation ongoing
    chip: blue
    icon: shield-exclamation-point
    title: Security Incident Affecting Qdrant Cloud
    meta:
      - { label: Detected, value: "December 3, 2026" }
      - { label: Last updated, value: "December 14, 2026" }
    href: /security/incidents/qdrant-cloud-december-2026/
---
