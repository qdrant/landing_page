---
# Every release, newest first: the kit's web/content/changelog.ts (qdrant.tech's /changelog/, read 2026-12-02).
# To add one, put it first in entries: an id (product and version or a slug), its product (an id from products),
# its date, a title, its kind (Release, Patch...), highlights (a list) or text (one line), and links. Inline code
# in backticks, links as [text](href).
section: changelog
weight: 20
products:
- id: qdrant
  label: Qdrant
  title: Open-source vector search
  tone: amaranth
- id: cloud
  label: Qdrant Cloud
  title: Managed and Hybrid Cloud
  tone: indigo
- id: private-cloud
  label: Qdrant Private Cloud
  title: Self-hosted on Kubernetes
  tone: purple
emptyText: No releases for this product in this year.
entries:
- id: qdrant-v1.21.0
  product: qdrant
  date: "2026-12-21"
  title: v1.21.0
  kind: Release
  highlights:
  - Index builds 5 to 8 times faster with [PiPNN](/documentation/manage-data/indexing/#indexing-algorithm-and-pipnn), the new default indexing algorithm, and a configurable [indexing effort](/documentation/manage-data/indexing/#indexing-effort)
  - Faster indexing of full-text and multi-valued payload fields, and fewer segment rewrites by the [merge optimizer](/documentation/ops-optimization/optimizer/#merge-optimizer)
  - "[Approximate sparse search](/documentation/search/text-search/sparse-vector-search/#approximate-sparse-search) for faster long sparse queries"
  - Faster [rescoring](/documentation/manage-data/quantization/#rescoring-strategy) with quantization, done per shard instead of per segment
  - "[Per-prefetch scores](/documentation/search/hybrid-queries/#return-prefetch-scores), [weighted DBSF fusion](/documentation/search/hybrid-queries/#weighted-dbsf), and [partial results in batch queries](/documentation/search/search/#handle-errors-per-query)"
  links:
  - { label: Read the release post, href: /blog/qdrant-1.21.x/ }
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.21.0 }
- id: private-cloud-1.18.0
  product: private-cloud
  date: "2026-12-21"
  title: 1.18.0
  kind: Release
  highlights:
  - Restrict the remote URLs that snapshots can be recovered from with `operator.settings.features.clusterManagement.qdrant.snapshotUrlRecovery.allowlist`, for clusters on Qdrant v1.21.0 or later
  - Fix resharding losing point deletes during shard migration
  - The operator now recreates pods that run with mixed image digests instead of reporting the cluster as healthy
  - The cluster manager now aborts shard transfers left behind by a removed peer
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1180-2026-12-21 }
- id: qdrant-v1.20.4
  product: qdrant
  date: "2026-12-15"
  title: v1.20.4
  kind: Patch
  highlights:
  - Fix consensus getting stuck when deleting a named vector from a collection with deferred points
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.20.4 }
- id: cloud-free-usage-of-cloud-inference-embedding-models
  product: cloud
  date: "2026-12-02"
  title: Free Usage of Cloud Inference Embedding Models
  kind: Release
  text: All hosted embedding models in Qdrant Cloud Inference can now be used for free.
  links: []
- id: qdrant-v1.20.3
  product: qdrant
  date: "2026-12-01"
  title: v1.20.3
  kind: Patch
  highlights:
  - Sparse vector search 1.7x to 4.9x faster, and faster BM25 scans
  - Fix collection data being deleted after moving a standalone node into a cluster, and deleted points coming back after a shard snapshot transfer
  - Security fixes, including crashes from deeply nested requests and payloads. Recovering snapshots from HTTPS URLs with a private certificate now requires `tls.ca_cert`
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.20.3 }
- id: private-cloud-1.17.0
  product: private-cloud
  date: "2026-11-23"
  title: 1.17.0
  kind: Release
  highlights:
  - "[Store Qdrant snapshots in Amazon S3](/documentation/private-cloud/qdrant-cluster-management/#storing-snapshots-in-object-storage) or an S3-compatible store instead of on snapshot volumes"
  - Optionally copy existing snapshots to the bucket with `operator.settings.features.clusterManagement.snapshotMigration.enable`
  - Fix the cluster manager keeping extra replicas when several nodes are scaled down at once
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1170-2026-11-23 }
- id: cloud-new-aws-region-seoul
  product: cloud
  date: "2026-11-17"
  title: "New AWS Region: Seoul"
  kind: Release
  text: Managed Cloud is now available in AWS Seoul (ap-northeast-2).
  links: []
- id: qdrant-v1.20.2
  product: qdrant
  date: "2026-11-16"
  title: v1.20.2
  kind: Patch
  highlights:
  - Significantly faster batch searches that apply the same filter to the same vector
  - HNSW graphs are built with the classic algorithm by default again, so `ef_construct` tunes graph quality on large segments
  - Fix a new peer failing to join the cluster right after a leader election
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.20.2 }
- id: qdrant-v1.20.1
  product: qdrant
  date: "2026-11-13"
  title: v1.20.1
  kind: Patch
  highlights:
  - Much faster filters with several conditions on cold on-disk payload indexes
  - Half as many reads in HNSW graph search on cold on-disk storage
  - Fix HNSW index builds being up to 3x slower on hosts with many cores, a regression in v1.20.0
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.20.1 }
- id: cloud-redesigned-backups-page
  product: cloud
  date: "2026-11-10"
  title: Redesigned Backups Page
  kind: Release
  text: The Backups page has a new design. You can now name backups and schedules, back up as often as every 30 minutes, and see pricing more clearly.
  links: []
- id: cloud-multi-factor-authentication-mfa
  product: cloud
  date: "2026-11-10"
  title: Multi-Factor Authentication (MFA)
  kind: Release
  text: You can now protect your Qdrant Cloud login with an authenticator app. Turn on MFA under Security in your user profile, and you enter a one-time code at every sign-in.
  links: []
- id: private-cloud-1.16.0
  product: private-cloud
  date: "2026-11-09"
  title: 1.16.0
  kind: Release
  highlights:
  - New `spec.config.storage.snapshots` field on `QdrantCluster` for storing Qdrant snapshots in S3, configured with Private Cloud 1.17.0 or later
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1160-2026-11-09 }
- id: cloud-qdrant-cloud-mcp
  product: cloud
  date: "2026-11-09"
  title: Qdrant Cloud MCP
  kind: Release
  text: Connect AI agents and coding assistants to Qdrant Cloud through an MCP server to manage clusters in plain language.
  links: []
- id: cloud-customer-managed-encryption-keys-on-azure
  product: cloud
  date: "2026-11-09"
  title: Customer-Managed Encryption Keys on Azure
  kind: Release
  text: Premium clusters on Azure can now encrypt their storage with a key you own in Azure Key Vault. Qdrant Support configures the cluster once your key is in place.
  links: []
- id: private-cloud-1.15.0
  product: private-cloud
  date: "2026-11-05"
  title: 1.15.0
  kind: Release
  highlights:
  - Fix global quotas being re-enabled after you disable or change them through the Qdrant quotas API
  - Default 90% quotas are now set in the Qdrant configuration, so quotas set through the API take precedence
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1150-2026-11-05 }
- id: cloud-invoice-payment-status
  product: cloud
  date: "2026-11-04"
  title: Invoice Payment Status
  kind: Release
  text: The billing page now shows whether each invoice is paid. If a charge failed, for example because a card expired, you can pay the invoice from a link.
  links: []
- id: private-cloud-1.14.0
  product: private-cloud
  date: "2026-11-03"
  title: 1.14.0
  kind: Release
  highlights:
  - Fix Pods in the `Failed` phase not being deleted automatically
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1140-2026-11-03 }
- id: cloud-backup-size-in-the-cloud-console
  product: cloud
  date: "2026-11-03"
  title: Backup Size in the Cloud Console
  kind: Release
  text: The backup lists now show the size of each backup, so you can see how much storage each one uses.
  links: []
- id: private-cloud-1.13.0
  product: private-cloud
  date: "2026-10-23"
  title: 1.13.0
  kind: Release
  highlights:
  - Support for Qdrant 1.20, with `io_uring` enabled automatically where available
  - "[Scale down disk space](/documentation/private-cloud/qdrant-cluster-management/#scaling-down-disk-space) by reducing `spec.resources.storage`"
  - Configurable [audit log output](/documentation/private-cloud/qdrant-cluster-management/#audit-logging)
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1130-2026-10-23 }
- id: cloud-io_uring-enabled-by-default
  product: cloud
  date: "2026-10-23"
  title: io_uring Enabled by Default
  kind: Release
  text: On Qdrant 1.20 or later, Qdrant Cloud now enables asynchronous disk I/O (io_uring) automatically where the node supports it. You no longer set it yourself.
  links: []
- id: cloud-stdout-audit-logs-on-hybrid-and-private-cloud
  product: cloud
  date: "2026-10-23"
  title: Stdout Audit Logs on Hybrid and Private Cloud
  kind: Release
  text: Hybrid Cloud and Private Cloud clusters can now write audit logs to standard output, so your log collector picks them up with the rest of your container logs. Requires Qdrant 1.20 or later.
  links: []
- id: cloud-default-disk-usage-quota
  product: cloud
  date: "2026-10-23"
  title: Default Disk Usage Quota
  kind: Release
  text: Clusters on Qdrant 1.20 or later now have a default disk usage quota. When a disk is nearly full, Qdrant rejects new writes with a clear error, so you can free up space or scale up before the node fails.
  links: []
- id: cloud-disk-downscaling
  product: cloud
  date: "2026-10-23"
  title: Disk Downscaling
  kind: Release
  text: You can now reduce a cluster’s disk size, for example after a temporary scale-up. Qdrant Cloud moves your data to nodes with smaller disks one at a time, without downtime.
  links: []
- id: cloud-default-memory-usage-quota
  product: cloud
  date: "2026-10-23"
  title: Default Memory Usage Quota
  kind: Release
  text: Clusters on Qdrant 1.20 or later now have a default memory quota. When a node gets close to its limit, Qdrant rejects new writes with a clear error, so the node doesn’t crash from running out of memory.
  links: []
- id: qdrant-v1.20.0
  product: qdrant
  date: "2026-10-22"
  title: v1.20.0
  kind: Release
  highlights:
  - "[BM25 scoring](/documentation/manage-data/indexing/#bm25-scoring) on full-text indexes"
  - Better code search with the [`code` tokenizer](/documentation/manage-data/indexing/#code)
  - Faster nested filters with [per-element indexes](/documentation/manage-data/indexing/#per-element-index-for-arrays-of-objects)
  - "16-bit and 8-bit TurboQuant datatypes: [`turbo16`](/documentation/manage-data/vectors/#turbo16) and [`turbo8`](/documentation/manage-data/vectors/#turbo8)"
  - "[Memory tiers](/documentation/ops-configuration/memory-tiers/) for more components, including the ID tracker"
  links:
  - { label: Read the release post, href: /blog/qdrant-1.20.x/ }
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.20.0 }
- id: private-cloud-1.12.0
  product: private-cloud
  date: "2026-10-21"
  title: 1.12.0
  kind: Release
  highlights:
  - Updated qdrant-cluster-manager and qdrant-cluster-exporter
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1120-2026-10-21 }
- id: private-cloud-1.11.0
  product: private-cloud
  date: "2026-10-16"
  title: 1.11.0
  kind: Release
  highlights:
  - Updated operator
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1110-2026-10-16 }
- id: cloud-migrate-from-turbopuffer
  product: cloud
  date: "2026-10-16"
  title: Migrate from Turbopuffer
  kind: Release
  text: The Qdrant Migration Tool can now copy vectors and attributes from Turbopuffer namespaces into Qdrant collections.
  links: []
- id: private-cloud-1.10.0
  product: private-cloud
  date: "2026-10-06"
  title: 1.10.0
  kind: Release
  highlights:
  - Global quota enforcement for Qdrant 1.20 and newer
  - Configurable Kubernetes cluster domain
  - Data volumes are kept for a configurable TTL after a cluster is deleted
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1100-2026-10-06 }
- id: qdrant-v1.19.2
  product: qdrant
  date: "2026-10-05"
  title: v1.19.2
  kind: Patch
  highlights:
  - Significantly faster sparse vector upserts
  - Fix storage corruption from torn writes in Gridstore
  - Raft snapshots no longer block access to all collections
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.19.2 }
- id: cloud-node-downtime-reasons
  product: cloud
  date: "2026-09-23"
  title: Node Downtime Reasons
  kind: Release
  text: When a node is down, the cluster overview now tells you why, for example out of memory, and what to do next. On Hybrid Cloud, it also shows why a node can’t be scheduled in your Kubernetes cluster.
  links: []
- id: cloud-aws-privatelink-for-hybrid-cloud
  product: cloud
  date: "2026-09-22"
  title: AWS PrivateLink for Hybrid Cloud
  kind: Release
  text: Hybrid Cloud environments on AWS can now reach the Qdrant Cloud control plane over AWS PrivateLink, including across regions, so management traffic from your Kubernetes cluster stays off the public internet.
  links: []
- id: qdrant-v1.19.1
  product: qdrant
  date: "2026-09-04"
  title: v1.19.1
  kind: Patch
  highlights:
  - Faster quantized scoring with prefetching and a reworked 4-bit TurboQuant SIMD implementation
  - 1.5x faster shard transfers for payload-heavy collections
  - Fix a data consistency issue when building payload indexes
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.19.1 }
- id: private-cloud-1.9.15
  product: private-cloud
  date: "2026-09-04"
  title: 1.9.15
  kind: Patch
  highlights:
  - Fix an edge case where a stuck init container could block a Qdrant upgrade
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1915-2026-09-04 }
- id: cloud-migrate-from-azure-ai-search
  product: cloud
  date: "2026-09-02"
  title: Migrate from Azure AI Search
  kind: Release
  text: The Qdrant Migration Tool can now copy vectors and document fields from Azure AI Search into Qdrant collections.
  links: []
- id: cloud-azure-private-link
  product: cloud
  date: "2026-08-28"
  title: Azure Private Link
  kind: Release
  text: Premium clusters on Azure can now accept traffic over Azure Private Link, so requests from your virtual network stay off the public internet. Qdrant Support sets up the connection.
  links: []
- id: private-cloud-1.9.14
  product: private-cloud
  date: "2026-08-21"
  title: 1.9.14
  kind: Patch
  highlights:
  - Faster cluster manager for clusters with many nodes
  - "Support for `rebalanceStrategy: disabled`"
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1914-2026-08-21 }
- id: cloud-new-aws-region-canada
  product: cloud
  date: "2026-08-13"
  title: "New AWS Region: Canada"
  kind: Release
  text: Managed Cloud is now available in AWS Canada (ca-central-1).
  links: []
- id: cloud-new-load-balancer-for-managed-cloud
  product: cloud
  date: "2026-08-13"
  title: New Load Balancer for Managed Cloud
  kind: Release
  text: Managed Cloud clusters now run behind a new load balancer that lowers request latency and gives snapshot uploads a longer timeout.
  links: []
- id: cloud-fewer-permissions-for-the-hybrid-cloud-agent
  product: cloud
  date: "2026-08-13"
  title: Fewer Permissions for the Hybrid Cloud Agent
  kind: Release
  text: The Qdrant Cloud agent now needs fewer permissions in your Kubernetes cluster.
  links: []
- id: cloud-separate-user-and-account-settings
  product: cloud
  date: "2026-08-13"
  title: Separate User and Account Settings
  kind: Release
  text: Your profile, appearance, security, and invitations now live in a user menu, separate from each account’s settings. A new accounts overview lets you switch, create, or leave accounts.
  links: []
- id: cloud-zone-aware-routing-for-multi-az-clusters
  product: cloud
  date: "2026-08-10"
  title: Zone-Aware Routing for Multi-AZ Clusters
  kind: Release
  text: The load balancer in front of multi-AZ clusters is now zone-aware. It keeps each request inside one availability zone where it can.
  links: []
- id: qdrant-v1.19.0
  product: qdrant
  date: "2026-08-05"
  title: v1.19.0
  kind: Release
  highlights:
  - The [`turbo4` datatype](/documentation/manage-data/vectors/#turbo4) stores vectors with 4-bit TurboQuant compression only
  - "[Memory tiers](/documentation/ops-configuration/memory-tiers/): one `memory` parameter sets `pinned`, `cached`, or `cold` per component"
  - "[Per-tenant IDF statistics](/documentation/manage-data/multitenancy/#per-tenant-idf-statistics) for sparse vector search"
  - "[Prefix match](/documentation/search/filtering/#prefix-match) and [slice](/documentation/search/filtering/#slice) filter conditions"
  - "[Web UI](/documentation/web-ui/) enhancements, including resharding progress"
  links:
  - { label: Read the release post, href: /blog/qdrant-1.19.x/ }
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.19.0 }
- id: cloud-force-deletion-for-hybrid-cloud-clusters
  product: cloud
  date: "2026-07-31"
  title: Force Deletion for Hybrid Cloud Clusters
  kind: Release
  text: You can now force-delete Hybrid Cloud clusters and backups whose Kubernetes infrastructure is already gone, without contacting support.
  links: []
- id: qdrant-v1.18.3
  product: qdrant
  date: "2026-07-17"
  title: v1.18.3
  kind: Patch
  highlights:
  - Fix query errors when using shard keys during resharding
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.18.3 }
- id: private-cloud-1.9.12
  product: private-cloud
  date: "2026-07-17"
  title: 1.9.12
  kind: Patch
  highlights:
  - Operator RBAC tightened to least privilege
  - Ingress and routing permissions are now feature-gated
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1912-2026-07-17 }
- id: cloud-load-balancer-ip-allowlists-for-hybrid-cloud
  product: cloud
  date: "2026-07-07"
  title: Load Balancer IP Allowlists for Hybrid Cloud
  kind: Release
  text: You can now limit which IP ranges reach a Hybrid Cloud cluster’s load balancer by setting loadBalancerSourceRanges in the Cloud Console or the Cloud API.
  links: []
- id: cloud-new-billing-page
  product: cloud
  date: "2026-07-01"
  title: New Billing Page
  kind: Release
  text: The billing page now shows your usage and costs in one place. If you have a committed-spend contract, you can also see your credit balance and how you’re using it.
  links: []
- id: cloud-joint-billing-for-multiple-accounts
  product: cloud
  date: "2026-06-29"
  title: Joint Billing for Multiple Accounts
  kind: Release
  text: Several Qdrant Cloud accounts that belong to one company can now be billed together.
  links: []
- id: private-cloud-1.9.10
  product: private-cloud
  date: "2026-06-25"
  title: 1.9.10
  kind: Patch
  highlights:
  - Configurable `LoadBalancerSourceRanges` for load balancer services
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#1910-2026-06-25 }
- id: cloud-customer-managed-encryption-keys-on-gcp
  product: cloud
  date: "2026-06-22"
  title: Customer-Managed Encryption Keys on GCP
  kind: Release
  text: Premium clusters on GCP can now encrypt their storage with a key you own in Cloud KMS. Qdrant Support configures the cluster once your key is in place.
  links: []
- id: cloud-simpler-hybrid-cloud-setup
  product: cloud
  date: "2026-06-19"
  title: Simpler Hybrid Cloud Setup
  kind: Release
  text: Creating a Hybrid Cloud environment is now a guided flow. You pick storage classes from the values in your Kubernetes cluster when you create a Qdrant cluster, and the configuration is validated before you continue.
  links: []
- id: cloud-new-gcp-region-iowa
  product: cloud
  date: "2026-06-16"
  title: "New GCP Region: Iowa"
  kind: Release
  text: Managed Cloud is now available in GCP Iowa (us-central1).
  links: []
- id: cloud-next-steps-after-creating-a-cluster
  product: cloud
  date: "2026-06-12"
  title: Next Steps After Creating a Cluster
  kind: Release
  text: After you create your first cluster, the API key dialog now shows next steps matched to the goal you chose at signup. Adding a key to an existing cluster stays a single step.
  links: []
- id: cloud-active-alerts-in-the-cloud-console
  product: cloud
  date: "2026-06-10"
  title: Active Alerts in the Cloud Console
  kind: Release
  text: Firing alerts now show on the cluster detail page in the Cloud Console, in addition to the email you already receive.
  links: []
- id: cloud-break-glass-users-for-sso
  product: cloud
  date: "2026-06-09"
  title: Break-Glass Users for SSO
  kind: Release
  text: Premium accounts with single sign-on (SSO) can now keep break-glass users who sign in without SSO, so you can still reach the Cloud Console if your identity provider is down. Qdrant Support sets them up on request.
  links: []
- id: cloud-private-service-connect-on-gcp
  product: cloud
  date: "2026-06-09"
  title: Private Service Connect on GCP
  kind: Release
  text: Premium clusters on GCP can now accept traffic over Private Service Connect, so requests from your network stay off the public internet. Qdrant Support sets up the connection.
  links: []
- id: qdrant-v1.18.2
  product: qdrant
  date: "2026-06-04"
  title: v1.18.2
  kind: Patch
  highlights:
  - Security fixes for REST auth path handling and malicious snapshots
  - Payload indexes are no longer rebuilt when only the `on_disk` flag changes
  - Fix a potential optimizer loop with multivectors and `prevent_unoptimized`
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.18.2 }
- id: cloud-qdrant-cloud-cli
  product: cloud
  date: "2026-06-02"
  title: Qdrant Cloud CLI
  kind: Release
  text: You can now manage Qdrant Cloud from your terminal with qcloud. Create and scale clusters, manage API keys and backups, and set up Hybrid Cloud environments from scripts and CI pipelines.
  links: []
- id: private-cloud-1.9.7
  product: private-cloud
  date: "2026-05-28"
  title: 1.9.7
  kind: Patch
  highlights:
  - Support for Qdrant 1.18
  - Configure Qdrant [audit logging](/documentation/private-cloud/qdrant-cluster-management/#audit-logging) through `spec.config.audit`
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#197-2026-05-28 }
- id: qdrant-v1.18.1
  product: qdrant
  date: "2026-05-22"
  title: v1.18.1
  kind: Patch
  highlights:
  - Authorize requests before accepting snapshot uploads
  - Validate vector dimensions before the WAL write for async upserts
  - Fixes for resharding, snapshot transfers, and filtering edge cases
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.18.1 }
- id: cloud-price-breakdown-at-cluster-creation
  product: cloud
  date: "2026-05-19"
  title: Price Breakdown at Cluster Creation
  kind: Release
  text: The cluster creation summary now breaks the price down into base package, extra disk, and disk speed tier, so you see what each choice costs.
  links: []
- id: qdrant-v1.18.0
  product: qdrant
  date: "2026-05-11"
  title: v1.18.0
  kind: Release
  highlights:
  - "[TurboQuant](/documentation/manage-data/quantization/) quantization"
  - "[Memory monitoring](/documentation/ops-monitoring/memory-usage/) with a per-component breakdown"
  - "[Add and remove named vectors](/documentation/manage-data/collections/#update-vector-schema) without recreating the collection"
  - "[Audit logging](/documentation/security/#audit-logging) improvements: a query API and request tracing IDs"
  - "[Per-collection API metrics](/documentation/ops-monitoring/monitoring/#per-collection-api-metrics)"
  links:
  - { label: Read the release post, href: /blog/qdrant-1.18.x/ }
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.18.0 }
- id: cloud-per-collection-metrics
  product: cloud
  date: "2026-05-06"
  title: Per-Collection Metrics
  kind: Release
  text: Clusters now report API metrics per collection by default, so you can see which collection drives request volume and latency.
  links: []
- id: cloud-redesigned-cluster-list
  product: cloud
  date: "2026-05-06"
  title: Redesigned Cluster List
  kind: Release
  text: The cluster list has a new card view and a cleaner table view, with search and filters. It shows status, version, region, and size at a glance, and works on mobile.
  links: []
- id: cloud-new-gcp-regions-zurich-and-sydney
  product: cloud
  date: "2026-05-04"
  title: "New GCP Regions: Zurich and Sydney"
  kind: Release
  text: Managed Cloud is now available in GCP Zurich (europe-west6) and GCP Sydney (australia-southeast1).
  links: []
- id: cloud-gpu-indexing-on-aws
  product: cloud
  date: "2026-04-24"
  title: GPU Indexing on AWS
  kind: Release
  text: You can now add a GPU to paid clusters on AWS to build HNSW indexes up to 4x faster, based on Qdrant benchmarks. Requires nodes with 16 GiB RAM or more.
  links: []
- id: cloud-multi-az-clusters
  product: cloud
  date: "2026-04-17"
  title: Multi-AZ Clusters
  kind: Release
  text: You can now spread a cluster across availability zones in one region, so it stays available if a zone goes down. Available on Premium, in regions with three or more zones.
  links: []
- id: cloud-disk-speed-tiers-on-aws
  product: cloud
  date: "2026-04-14"
  title: Disk Speed Tiers on AWS
  kind: Release
  text: "You can now choose a disk speed tier for clusters on AWS: Cost-Optimized, Balanced, or Performance. Faster tiers add IOPS and throughput for write-heavy and disk-based workloads, and switching doesn’t restart your nodes."
  links: []
- id: cloud-audit-logging-for-clusters
  product: cloud
  date: "2026-04-13"
  title: Audit Logging for Clusters
  kind: Release
  text: You can now record every API call made to a cluster, with the action, time, API key or user, IP address, and result. Available on all paid clusters running Qdrant 1.17 or later.
  links: []
- id: cloud-private-link-endpoints-in-every-availability-zone
  product: cloud
  date: "2026-04-08"
  title: Private Link Endpoints in Every Availability Zone
  kind: Release
  text: AWS PrivateLink endpoints for Premium clusters now cover every availability zone in a region, so the connection works whichever zones your network uses.
  links: []
- id: cloud-new-aws-region-ohio
  product: cloud
  date: "2026-03-31"
  title: "New AWS Region: Ohio"
  kind: Release
  text: Managed Cloud is now available in AWS Ohio (us-east-2).
  links: []
- id: cloud-new-cluster-scaling-page
  product: cloud
  date: "2026-03-30"
  title: New Cluster Scaling Page
  kind: Release
  text: You can now scale a cluster horizontally and vertically in one step, on a page that works like cluster creation. Scaling a free cluster makes clear that you’re upgrading to a paid one.
  links: []
- id: qdrant-v1.17.1
  product: qdrant
  date: "2026-03-27"
  title: v1.17.1
  kind: Patch
  highlights:
  - Deferred point updates with `prevent_unoptimized=true`
  - Non-blocking Gridstore flushes for lower search tail latency
  - "Security fix: snapshots are recovered only from the snapshot directory"
  links:
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.17.1 }
- id: cloud-more-cluster-alerts
  product: cloud
  date: "2026-03-17"
  title: More Cluster Alerts
  kind: Release
  text: Qdrant Cloud now emails account owners about more cluster problems, including CPU throttling, unhealthy nodes, uneven load across nodes, too many collections, and API keys about to expire. Each alert explains how to fix it.
  links: []
- id: cloud-simpler-user-invitations
  product: cloud
  date: "2026-03-10"
  title: Simpler User Invitations
  kind: Release
  text: You now choose a role when you invite someone to an account. When you assign roles, the Cloud Console suggests existing members as you type.
  links: []
- id: qdrant-v1.17.0
  product: qdrant
  date: "2026-02-20"
  title: v1.17.0
  kind: Release
  highlights:
  - "[Relevance Feedback Query](/documentation/search/search-relevance/#relevance-feedback)"
  - "[Lower search latency](/documentation/search/low-latency-search/) under write load and with delayed fan-outs"
  - "[Cluster-wide telemetry](/documentation/ops-monitoring/monitoring/#cluster-wide-telemetry) and [optimization monitoring](/documentation/ops-optimization/optimizer/#optimization-monitoring)"
  - Redesigned point search in the [Web UI](/documentation/web-ui/)
  links:
  - { label: Read the release post, href: /blog/qdrant-1.17.x/ }
  - { label: Full release notes, href: https://github.com/qdrant/qdrant/releases/tag/v1.17.0 }
- id: private-cloud-1.9.6
  product: private-cloud
  date: "2026-02-19"
  title: 1.9.6
  kind: Patch
  highlights:
  - Support for Qdrant 1.17
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#196-2026-02-19 }
- id: private-cloud-1.9.5
  product: private-cloud
  date: "2026-02-18"
  title: 1.9.5
  kind: Patch
  highlights:
  - Support for VolumeAttributesClasses on storage volumes
  - Metrics exposed on a separate port for finer NetworkPolicy control
  - Extended status information, including the Qdrant Pod zone
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#195-2026-02-18 }
- id: cloud-topology-spread-constraints-for-hybrid-cloud
  product: cloud
  date: "2026-02-10"
  title: Topology Spread Constraints for Hybrid Cloud
  kind: Release
  text: You can now set Kubernetes topology spread constraints on Hybrid Cloud clusters to control how Qdrant pods spread across zones and nodes.
  links: []
- id: cloud-new-azure-regions-tokyo-and-washington
  product: cloud
  date: "2026-02-06"
  title: "New Azure Regions: Tokyo and Washington"
  kind: Release
  text: Managed Cloud is now available in Azure Tokyo (japaneast) and Azure Washington (westus2).
  links: []
- id: cloud-cluster-labels
  product: cloud
  date: "2026-01-21"
  title: Cluster Labels
  kind: Release
  text: You can now add key-value labels to clusters, for example for a team or cost center, and filter by them. Pick one label for cost attribution to see spend per label in consumption reports.
  links: []
- id: private-cloud-1.9.4
  product: private-cloud
  date: "2026-01-15"
  title: 1.9.4
  kind: Patch
  highlights:
  - Configurable labels for qdrant-cluster-manager
  - qdrant-cluster-exporter RBAC limited to the release namespace
  links:
  - { label: Full release notes, href: /documentation/private-cloud/changelog/#194-2026-01-15 }
---
