---
title: Support
short_description: "Qdrant support levels, response times by severity, and how to open a ticket through the support portal, email, or a private channel."
description: "Get help from Qdrant: compare Community, Standard, Premium, and Enterprise support, see response times by severity, and learn what to include when you open a ticket."
weight: 305
partition: deploy
aliases:
    - /documentation/cloud/support/
---

# Qdrant Support

Welcome to Qdrant Support. We're committed to getting you the help you need.

Using an AI coding assistant? Qdrant's [agentic tools](/documentation/agentic-tools/) give it current, official guidance on troubleshooting, performance, scaling, and deployment, so it can answer many questions before you need to open a ticket.

## If You Need Help Right Now

{{< cards-list >}}
- icon: /icons/outline/life-buoy-purple.svg
  title: Open a Ticket
  content: Premium or Standard customers, open a ticket in the support portal.
  link: https://support.qdrant.io/
- icon: /icons/outline/discord-blue.svg
  title: Community Discord
  content: Open source and free tier users, ask in our community Discord.
  link: https://qdrant.to/discord/
- icon: /icons/outline/square-activity-blue.svg
  title: Service Status
  content: Check the current health of our service on the status page.
  link: https://status.qdrant.io/
{{< /cards-list >}}

## Support Levels

Every paid Qdrant Cloud account includes Standard support. Premium and Enterprise add 24/7 coverage, faster response times, private channels with the Qdrant team, and engineering help with migrations, architecture, and performance. The [Qdrant Cloud SLA](https://qdrant.to/sla/) is the binding source for every uptime and response-time figure on this page.

| | Community | Standard | Premium | Enterprise |
| --- | --- | --- | --- | --- |
| Who it's for | Free tier and open source users | Production workloads on any paid tier | Business-critical workloads that need 24/7 coverage | Large or regulated deployments that need custom terms |
| Price | Free | Included with every paid tier | Committed-spend contract with an annual minimum | On request |
| Support hours | Best effort | Business hours | 24/7 for Severity 1 and 2 | 24/7, 365 days a year |
| Severity 1 response | None | 4 business hours | 1 hour | Custom |
| Channels | Discord | Support portal and email | Portal, email, and an optional private Slack or Discord channel | Portal, email, and a private channel |
| Uptime SLA | None | 99.5% | 99.9%, or 99.95% multi-AZ | Custom |
| Migration support | No | No | Included | Included |
| Architecture and performance consulting | No | No | No | Included |
| Forward Deployed Engineer | No | No | Optional add-on | Optional add-on |

Premium also includes SSO, private network connectivity, and customer-managed encryption keys. See [Premium Tier](/documentation/cloud-premium/).

## Premium Resources

Premium customers get more than faster response times. You also get people at Qdrant who know your deployment.

{{< cards-list >}}
- icon: /icons/outline/user-cog-blue.svg
  title: Dedicated Technical Success Manager
  content: A named contact at Qdrant who learns your use case and architecture, runs regular reviews, coordinates with Support and Engineering on escalations, and helps you plan for growth, upgrades, and new features.
- icon: /icons/outline/code-xml-blue.svg
  title: Access to Forward Deployed Engineers
  content: Qdrant engineers who work hands-on with your team on design, tuning, and migrations, to improve search quality and performance and to reduce infrastructure cost.
{{< /cards-list >}}

## Response Times

The severity you choose when you open a ticket sets the response-time commitment. Pick the one that matches the impact on your system or your users.

| Severity | Impact | Standard | Premium |
| --- | --- | --- | --- |
| 1 | The database service can't operate for all or most of your users: it won't start or authenticate, or it can't query or write data. | 4 business hours | 1 hour |
| 2 | Important functionality in the database service or the Cloud Console doesn't work, or some of your users can't use the service. | 6 business hours | 2 hours |
| 3 | Some functionality is impaired, but you can keep working. | 24 business hours | 4 business hours |
| 4 | General usage questions, cosmetic issues, documentation errors, and cases opened by email. | 24 business hours | 24 business hours |

Business hours are Monday to Friday, 08:00 to 18:00 CET, excluding public holidays in Germany. On Premium, Severity 1 and 2 commitments run around the clock. Enterprise response times are set in your contract. Qdrant Support may adjust a ticket's severity after review; the commitment applies to the severity both parties agree on.

## Contact Qdrant Support

{{< cards-list >}}
- icon: /icons/outline/headphones-blue.svg
  title: Support Portal
  content: Open a ticket at support.qdrant.io or from the Qdrant Cloud Console. Use the portal for every Severity 1 and 2 issue.
  link: https://support.qdrant.io/
- icon: /icons/outline/mail-blue.svg
  title: Email
  content: "Write to [support@qdrant.io](mailto:support@qdrant.io). Email is for lower-priority issues, so use the portal for anything urgent."
- icon: /icons/outline/message-square-blue.svg
  title: Private Channel
  content: Premium and Enterprise customers can have a private Slack or Discord channel for day-to-day questions. For Severity 1 and 2 issues, open a ticket as well.
{{< /cards-list >}}

## Open a Ticket

The ticket form asks for a request type, a severity level, and details about the issue. The request types are:

{{< cards-list >}}
- icon: /icons/outline/file-text-blue.svg
  title: Information
  content: Questions, analysis, or troubleshooting
- icon: /icons/outline/bug-blue.svg
  title: Incidents
  content: Bugs or disruptions in service
- icon: /icons/outline/circle-dollar-sign-blue.svg
  title: Billing
  content: Charges, invoices, or payments
- icon: /icons/outline/rocket-blue.svg
  title: Features
  content: Suggestions or enhancement requests
{{< /cards-list >}}

### What to Include

- The ID of your Qdrant Cloud cluster
- The affected collections
- Code that shows how you call the Qdrant API
- Logs or error messages from your application
- Relevant telemetry or traces
- For Hybrid or Private Cloud: Qdrant component logs and Kubernetes state

### Hybrid and Private Cloud: Attach a Support Bundle

The [support bundle script](https://github.com/qdrant/qdrant-cloud-support-tools/tree/main/support-bundle) collects environment metadata, collection names, and configuration. It doesn't contain your data or API keys. See [Troubleshooting Hybrid Cloud](/documentation/hybrid-cloud/troubleshooting/) and [Troubleshooting Private Cloud](/documentation/private-cloud/troubleshooting/) for what to collect first.

## SLA Coverage

{{< cards-list >}}
- icon: /icons/outline/layers-blue.svg
  title: Supported Versions
  content: The uptime SLA doesn't cover clusters running a version older than the current minor version and the 3 before it. Newer versions also include fixes that often resolve issues before you need a ticket.
- icon: /icons/outline/cloud-hybrid-blue.svg
  title: Hybrid Cloud and Private Cloud
  content: "Your support plan applies, including 24/7 and migration support on Premium. The uptime SLA doesn't, because these clusters run on your infrastructure. See [Shared Responsibility](/documentation/shared-responsibility/)."
- icon: /icons/outline/money-growth-blue.svg
  title: Claim Service Credits
  content: If a Managed Cloud cluster misses its uptime commitment, open a ticket within 3 working days on Standard or 5 on Premium, with the details in section 9 of the SLA.
{{< /cards-list >}}

## Service Status

Before you open a ticket, check the status page for known incidents and scheduled maintenance.

<a href="https://status.qdrant.io/" class="button button_contained button_sm" target="_blank">Check Status</a>

## Community Support

Anyone can ask questions in the [Qdrant Discord community](https://qdrant.to/discord/), where Qdrant engineers and other users answer on a best-effort basis. Community support has no response-time commitment. Free tier accounts get community support only.

## Talk to Us About Premium or Enterprise Support

For 24/7 coverage, faster response times, a custom SLA, or hands-on help from Qdrant engineers, talk to our sales team.

<a href="/contact-us/" class="button button_contained button_sm">Contact Sales</a>
