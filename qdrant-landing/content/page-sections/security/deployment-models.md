---
# The security on each deployment model (conversion.ts securityMatrix). The kit leaves out its action.
section: comparison-table
weight: 20
layout: matrix
header: { title: What Security You Get on Each Deployment Model }
columns:
  - { label: Qdrant Cloud, icon: cloud }
  - { label: Hybrid / Private Cloud, icon: layers }
  - { label: Self-Hosted, icon: server }
groups:
  - rows:
      - { label: Encryption in transit (TLS), values: [Built-in, Customer configuration, Customer configuration] }
      - label: Encryption at rest
        values: ["Built-in; Customer-provided keys (Premium)", Customer configuration, Customer configuration]
      - label: Audit Logging
        values: [Available on paid clusters, Available on paid clusters, Customer configuration]
      - label: Cloud Management Console role-based access control (RBAC)
        values: [Built-in, "Built-in, Hybrid only", Not applicable]
      - label: Single sign-on (SSO)
        values: [Included with Premium, Available on request (Hybrid only), Not applicable]
      - { label: Private network connectivity, values: [Included with Premium, Not applicable, Not applicable] }
      - label: "Compliance documentation (SOC 2 Type 2, HIPAA)"
        values:
          - text: Available via
            link: { label: Trust Center, href: "https://app.drata.com/trust/9cbbb75b-0c38-11ee-865f-029d78a187d9" }
          - text: Available via
            link: { label: Trust Center, href: "https://app.drata.com/trust/9cbbb75b-0c38-11ee-865f-029d78a187d9" }
          - Not applicable
---
