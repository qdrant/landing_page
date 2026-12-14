---
# The enterprise cards, with no heading of their own (security.ts securityEnterprise); the compliance card
# holds the home page's certification badges.
section: bento
# An anchor for the compliance card, which leads this section (the kit, 2026-12-04).
id: compliance
weight: 50
layout: cards
label: Enterprise Security
media: false
cards:
  - title: Compliance and Certifications
    text: "Qdrant holds SOC 2 Type 2 and HIPAA certifications. Pull compliance reports directly from the Trust Center. For deployments subject to GDPR, Qdrant provides a Data Processing Agreement covering data protection and privacy commitments. Contact Qdrant to discuss Personal Health Information (PHI) data handling requirements for your deployment."
    link:
      label: Request Reports in the Trust Center
      href: "https://app.drata.com/trust/9cbbb75b-0c38-11ee-865f-029d78a187d9"
    visual: { name: compliance-badges }
  - title: Audit Logging
    text: "Audit logging, available on paid clusters, captures operations performed through the Qdrant API, including user and API key attribution, timestamp, target collection, and result of the action."
    link: { label: Activate Audit Logging, href: "/documentation/cloud/configure-cluster/#audit-logging" }
  - title: Network Isolation and Private Connectivity
    text: "Connect your Qdrant Managed Cloud cluster to your VPC using private links, so traffic between your application and the cluster travels over your private network. Private link connectivity is available to Premium customers."
    link: { label: Learn About Private Connectivity, href: "/documentation/cloud-premium/" }
    tag: ONLY AVAILABLE ON PREMIUM TIER
    icon: network
  - title: Single Sign-On
    text: "Qdrant Cloud supports enterprise SSO for Premium tier customers, with support for Active Directory/LDAP, ADFS, Azure Active Directory Native, Google Workspace, OpenID Connect, Okta, PingFederate, and SAML."
    link: { label: Set Up SSO, href: "/documentation/cloud-account-setup/#enterprise-single-sign-on-sso" }
    tag: ONLY AVAILABLE ON PREMIUM TIER
    icon: key-round
  - title: Access Control and RBAC
    text: Qdrant Cloud lets you manage permissions for cloud resources at the collection-level inside the Qdrant Cloud Management Cloud Console.
    link: { label: Configure RBAC, href: "/documentation/cloud-account-setup/role-management/" }
    icon: user-cog
---
