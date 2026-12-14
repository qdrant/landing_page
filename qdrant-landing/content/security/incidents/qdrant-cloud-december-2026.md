---
title: Security Incident Affecting Qdrant Cloud
description: On December 3, 2026, we detected unauthorized access to parts of the infrastructure that runs Qdrant Cloud. What we know, who is affected, and what you should do now.
status: Investigation ongoing
detected: 2026-12-03
updated: 2026-12-14
updates:
  - date: 2026-12-14
    text: Corrected our earlier statements on containment and credential rotation. Added what we know about affected deployments and customer data.
  - date: 2026-12-04
    text: Initial notice to customers.
---

## Summary

On December 3, 2026, we detected unauthorized access to parts of the infrastructure that runs Qdrant Cloud. We notified customers on December 4, 2026.

**As of December 14, 2026, we have found no evidence that the attacker still has access to our systems or that the attacker accessed data stored in customer clusters.**

Our investigation continues. We'll update this page as we confirm findings and will email you about any material change.

## What You Should Do Now

As a precaution, we recommend that you:

- Rotate the database API keys of your Qdrant Cloud clusters
- Rotate your Qdrant Cloud management API keys
- Rotate any credentials you've shared with us in support tickets, such as API keys, tokens, or passwords
- Review the users who have access to your account
- Turn on multi-factor authentication if you haven't already
- Restrict access to your clusters to known IP ranges where possible
- Treat unexpected messages about this incident with caution, especially requests for payments or changes to bank details, and verify them through a channel you already know

> **We'll never ask you for passwords, API keys, or other credentials in connection with this incident.** Treat any such request as suspicious, even if it appears to come from Qdrant.

## Who Is Affected

- **Qdrant Cloud.** The attacker gained access to parts of the infrastructure that runs Qdrant Cloud and our directory of Qdrant Cloud users. The names and email addresses of registered users may have been copied. For some clusters, the attacker read configuration details such as cluster name and region. These details don't include any data stored in the clusters.
- **Hybrid Cloud.** Your clusters run in your own infrastructure. Our review has found no unauthorized uploads or deletions of images in our container registry.
- **Private Cloud.** Private Cloud deployments run entirely in your own infrastructure and aren't managed through the affected systems. Our review has found no unauthorized uploads or deletions of images in our container registry.

## Correction to Our Earlier Updates

We previously said that the incident was contained on December 6, 2026, and that credential rotation was complete. Both statements were premature. The attacker continued trying to access our systems after December 6, and we've found no evidence that these attempts reached customer accounts.

## What We've Done

- Revoked the compromised access and rotated administrative credentials
- Further restricted network access to the affected infrastructure
- Expanded security logging and monitoring across our infrastructure
- Worked with the incident response teams of our cloud partners
- Reviewed the available access logs of customer clusters that run in our infrastructure
- Contacted customers directly where our findings required it
- Notified the Berlin Commissioner for Data Protection and Freedom of Information and the German Federal Office for Information Security (BSI), and kept both informed of our findings

## Frequently Asked Questions

### Will I Be Told If My Data Is Affected?

Yes. If our investigation finds that your clusters or your data require action from you, we will contact you directly.

### I've Already Contacted Support About This Incident. Do I Need to Do Anything?

No. We're working through every open ticket. For a new question, contact [our support team](/documentation/support/) and we'll get back to you.
