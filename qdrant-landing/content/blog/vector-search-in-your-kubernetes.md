---
draft: false
title: "Run Vector Search in Your Own Kubernetes with Qdrant Hybrid Cloud"
short_description: "Keep your vector data in your own cloud account while Qdrant runs the database work inside your Kubernetes."
description: "Keep your vector data in your own cloud account while Qdrant runs the database work. See who runs what in Qdrant Hybrid Cloud, the exact telemetry list Qdrant receives, and what your platform team needs ready before sizing the first cluster."
preview_image: /blog/vector-search-in-your-kubernetes/preview/social_preview.jpg
social_preview_image: /blog/vector-search-in-your-kubernetes/preview/social_preview.jpg
date: 2026-11-30T00:00:00.000Z
author: Meina Ghafouri
featured: false
tags:
  - hybrid cloud
  - kubernetes
  - bring your own cloud
  - BYOC
  - data residency
  - platform engineering
---

## Who Runs What When Qdrant Lives in Your Kubernetes?

The search team has picked Qdrant. Then the platform lead opens the security questionnaire: which cloud account holds the vectors, what the vendor can see, and who gets paged when a node fails at 2 a.m.

Qdrant runs the database work inside your cluster, and your team keeps running the Kubernetes underneath it.

![The security questionnaire asks which cloud account holds the vectors, what the vendor can see, and who gets paged when a node fails. The answers: your account, telemetry and metrics only, and Qdrant for database failover with your team for nodes](/blog/vector-search-in-your-kubernetes/security-questionnaire.svg)

*Each question on the security review has a short answer.*

Self-hosting keeps vector data in your environment, and your team runs every part of the database on top of the cluster. Hybrid Cloud, Qdrant's bring your own cloud (BYOC) option, keeps the data there and splits the work. Your Qdrant clusters run in your Kubernetes, on your storage and compute. Onboarding installs Qdrant's Operator, Cloud Agent, and Prometheus Agent in a namespace you choose, and Qdrant runs the database work through them, applying the changes you make in the Qdrant Cloud Console, CLI, API, or Terraform. The Operator carries out each job, the Cloud Agent receives your instructions from Qdrant Cloud, and the Prometheus Agent sends the metrics.

Your team runs the cluster underneath: Kubernetes, nodes, storage, networking, and recovery for the cluster itself. Qdrant receives telemetry, metrics, and status information, listed item by item in the telemetry section. The data in your Qdrant clusters stays inside your environment, out of Qdrant Cloud's view ([Hybrid Cloud](/documentation/hybrid-cloud/)).

![Qdrant's components run in one namespace inside your Kubernetes cluster and connect outbound on port 443 to Qdrant Cloud, while your team runs the nodes, storage, and networking underneath](/blog/vector-search-in-your-kubernetes/who-runs-what.svg)

*The connection runs outbound from your cluster. Qdrant's components work inside one namespace, and everything beneath it stays with your team.*

**The rest of this post follows that split. Qdrant runs the database work, and your team runs the cluster it lives on.**

## Choose Hybrid Cloud When Your Team Already Runs Kubernetes

The table compares where each deployment runs, who manages Kubernetes, and what Qdrant can access. Hybrid Cloud is part of the Enterprise plan.

| | Managed Cloud | Hybrid Cloud (BYOC) | Private Cloud |
|---|---|---|---|
| **Data plane** | Qdrant-operated cloud (AWS, GCP, Azure) | Your Kubernetes | Your Kubernetes |
| **Kubernetes management** | Qdrant | Your team | Your team |
| **Qdrant's access to your data** | Restricted and audited | Telemetry and metadata only | None |
| **Air-gapped operation** | No | No | Yes |

Source: [Shared Responsibility](/documentation/shared-responsibility/).

It fits teams such as:

- A team that runs open-source Qdrant on its own Helm chart and wants Qdrant to take over the database work
- A software company whose enterprise customers audit its data handling
- A team that keeps regulated documents in its own environment for RAG or search
- A small platform team on managed Kubernetes and Terraform
- A team on a European provider, on-premises, or behind a proxy

Another deployment suits these teams:

- **A Kubernetes team that's still forming:** Managed Cloud runs the infrastructure, and Premium adds private network connections ([Shared Responsibility](/documentation/shared-responsibility/)).
- **Every byte stays on site, telemetry included:** Private Cloud runs the same Operator, air-gapped from the Qdrant Cloud Console ([Private Cloud](/documentation/private-cloud/)).
- **Comfortable scripting operations yourself:** open source on the Helm chart, with community support ([Installation](/documentation/installation/)).

If your team already runs Kubernetes in production and the data has to stay in your own account, Hybrid Cloud gives you both: your cluster and your storage, with Qdrant doing the database work on top.

## Give Your Security Team the Exact Telemetry List Qdrant Receives

The only connection runs outbound from your cluster on port 443, and your Kubernetes API, cloud provider APIs, and credentials stay with your team. That leaves the questionnaire's second question: what the vendor can see. The first column stays with your team, and the second column is everything Qdrant Cloud receives.

| Stays in Your Cluster | Goes to Qdrant Cloud |
|---|---|
| Vectors and payloads, on your storage | Health status and resource usage of the databases and Qdrant's components |
| Backups, as volume snapshots in your account | Metrics the databases and Qdrant's components expose |
| Cluster API keys, in your own systems | Kubernetes cluster details: node count and capacity, storage classes, distribution and version |
| Database logs, for your own log system | Database details: collection names and configuration, and counts of vectors, queries, and indexing operations |
| Kubernetes API, cloud provider APIs, and credentials, with your team | Kubernetes operations and scheduling events for the databases and Qdrant's components |

The Cloud Agent receives management instructions from `grpc.cloud.qdrant.io`, and the Prometheus Agent and Kubernetes event exporter post telemetry to `api.cloud.qdrant.io`. The kubelet and Helm controller pull images and charts from `registry.cloud.qdrant.io` unless you point them at your own mirror. Only people's browsers reach the Console at `cloud.qdrant.io` ([Hybrid Cloud](/documentation/hybrid-cloud/), [Shared Responsibility](/documentation/shared-responsibility/)). The databases themselves operate solely within your network, on your storage and compute. The connection carries management instructions in and telemetry out.

> **Bazaarvoice** runs Qdrant Hybrid Cloud inside its own VPC on Kubernetes, with 2.7 billion review vectors. [Read the Bazaarvoice case study](/blog/case-study-bazaarvoice/)

The controls on the data stay yours. Each backup follows the encryption rules of your StorageClass ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)). By default, database pods accept traffic only on ports 6333 and 6334 from inside the Kubernetes cluster, and you can widen or narrow that in the environment's network policies ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)). TLS and the API key secrets are cluster settings you control ([Configure, Scale and Update](/documentation/hybrid-cloud/configure-scale-upgrade/)). On AWS, Qdrant can set up a private link for the Agent's traffic to the management plane ([Shared Responsibility](/documentation/shared-responsibility/)).

Hybrid Cloud changes the data's location, and your own controls on the cluster set its security posture. Ask Qdrant Sales for subprocessor status and the data processing and business associate terms that apply, in writing. Qdrant's [Trust Center](https://qdrant.to/trust-center) holds the security documentation.

Hand your security team the table and the host list, and their review starts from exactly what Qdrant receives, where it goes, and which controls on the data remain in your hands.

## Hand the Database Work to Qdrant, and Run the Cluster Your Way

Start each job from the Console, the `qcloud` CLI, the Cloud API, or Terraform, and Qdrant carries it out through the Operator in your cluster ([Configure, Scale and Update](/documentation/hybrid-cloud/configure-scale-upgrade/)).

![Each thing your team provides on the cluster pairs with a database job Qdrant runs on it: nodes and shard rebalancing, storage classes and backups, the Kubernetes distribution and upgrades, regional recovery and failover, component alerts and database alerts](/blog/vector-search-in-your-kubernetes/handoff.svg)

*Qdrant runs each database job on a piece of the cluster your team provides.*

### Qdrant Runs the Database

- **Upgrades.** You start a Qdrant version upgrade, and Qdrant runs it as a rolling restart while a replicated multi-node cluster keeps serving queries. A single-node cluster, or an unreplicated collection, pauses briefly while its pod restarts ([Configure, Scale and Update](/documentation/hybrid-cloud/configure-scale-upgrade/)).
- **Operator and Agent updates.** Qdrant applies them automatically as they ship, and each update stays applied, so tell your change board up front.
- **Scaling.** When you add nodes, Qdrant rebalances shards across them, and on a multi-node cluster you reshard a live collection through the API ([Cluster Scaling](/documentation/cloud/cluster-scaling/)).
- **Backups and restores.** Set a backup schedule. Restore in place, which suspends the cluster and reverts its data and configuration to the backup, or restore into a new cluster to test recovery ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)).
- **Failover.** Qdrant handles database failover through the Operator ([Shared Responsibility](/documentation/shared-responsibility/)).
- **Alerts.** Get the same fixed email alerts as Managed Cloud: an unhealthy cluster, a node out of memory, CPU throttling, too many collections, disk space, and a version outside the SLA. They go to the account owner (worth checking who that is before go-live) ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).

> **Bayer** moved from self-hosted Qdrant to Hybrid Cloud and has run a four-node cluster with roughly 135 million points for more than two years. "Self-hosting was already quite demanding for us. Our team is not that big, so we decided to use hybrid management." [Read the Bayer case study](/blog/case-study-bayer/)

Your team decides when each upgrade, resize, or restore happens, and Qdrant does the work through the Operator, so running the database becomes a set of requests your team makes from the Console, CLI, API, or Terraform.

### Your Team Runs the Cluster

The 2 a.m. page for a failed node comes to your team, so have each item ready before the install.

- **Kubernetes.** Run any standard-compliant distribution, in the cloud, on-premises, or at the edge, on x86_64 or ARM64 nodes ([Deployment Platforms](/documentation/hybrid-cloud/platform-deployment-options/)).
- **Nodes.** The smallest Qdrant node needs 2 GiB of RAM, 0.5 vCPU, and 8 GiB of disk ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)).
- **Storage.** Provide CSI block storage, with a StorageClass, volume expansion, and a VolumeSnapshotClass.
- **Network.** Open outbound port 443 to the hosts in the telemetry section, through your proxy if you use one. If your nodes pull only from internal registries, mirror Qdrant's images and Helm charts to your own registry and keep the mirror in sync ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)).
- **Your own alerts.** Build alerts on the Operator's metrics (port 9290) and the Cloud Agent's metrics (port 9090), so your team hears about a stalled Agent ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).
- **Recovery across regions.** A restore stays in the Kubernetes cluster that holds the snapshot, so plan disaster recovery for that cluster and its region ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)).

> **FAZ** runs Qdrant in its own Azure Kubernetes Service environment and indexes more than 14 million vectors with daily ingest. [Read the FAZ case study](/blog/case-study-faz/)

Most of this is Kubernetes work your team already does, with the tools it already uses, so adding Qdrant means preparing the cluster you know and leaving the database work to the Operator.

## Bring the Answers Back to Your Security Review

Back to the questionnaire. The vectors sit in your cloud account, on your storage. Qdrant sees the telemetry list and only that. And the 2 a.m. page splits the way the work does: Qdrant handles database failover, and your team handles the nodes ([Shared Responsibility](/documentation/shared-responsibility/)).

From here, the order of work is short:

1. Read that page with your security team, and share the telemetry list and the host list with them.
2. Get the cluster ready: the storage and snapshot classes, outbound port 443 to the four hosts, and your own alerts on the Operator and Cloud Agent.
3. Size the first cluster with the [capacity planning](/documentation/capacity-planning/) page, then run the [setup](/documentation/hybrid-cloud/hybrid-cloud-setup/).
