---
draft: false
title: "Qdrant's Operator Runs the Database. Your Team Operates the Cluster."
short_description: "BYOC keeps your vector data in your own cloud account and your platform team on call for the cluster. See what that work is, and when Managed Cloud fits better."
description: "Bring your own cloud (BYOC) keeps vector data in your account, and your platform team keeps the cluster underneath it. See what your team runs and what Qdrant runs in Hybrid Cloud, the exact telemetry Qdrant receives, and how to tell whether Managed Cloud would pass your security review."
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
  - managed cloud
  - platform engineering
---

## Know Who Runs What When Qdrant Lives in Your Kubernetes

The search team has picked Qdrant. Then the platform lead opens the security questionnaire: which cloud account holds the vectors, what the vendor can see, and who gets paged when a node fails at 2 a.m.

Qdrant's Operator is software, and it can run the database inside your cluster. An operator is also a person: the one who keeps everything under that software running and takes the page. The questionnaire is asking who that person is.

![The security questionnaire asks which cloud account holds the vectors, what the vendor can see, and who gets paged when a node fails. The answers: your account, telemetry and metrics only, and Qdrant for database failover with your team for nodes](/blog/vector-search-in-your-kubernetes/security-questionnaire.svg)

*Each question on the security review has a short answer, and the third one names your team.*

Self-hosting keeps vector data in your environment, and your team runs every part of the database on top of the cluster. Hybrid Cloud, Qdrant's bring your own cloud (BYOC) option, keeps the data there and splits the work. Your Qdrant clusters run in your Kubernetes, on your storage and compute. Onboarding installs Qdrant's Operator, Cloud Agent, and Prometheus Agent in a namespace you choose, and Qdrant runs the database work through them, applying the changes you make in the Qdrant Cloud Console, CLI, API, or Terraform.

Your team runs the cluster underneath: Kubernetes, nodes, storage, networking, and recovery for the cluster itself. Qdrant receives telemetry, metrics, and status information, listed item by item in the telemetry section. The vectors, payloads, keys, backups, and logs stay in your cluster ([Hybrid Cloud](/documentation/hybrid-cloud/)).

![Qdrant's components run in one namespace inside your Kubernetes cluster and connect outbound on port 443 to Qdrant Cloud, while your team runs the nodes, storage, and networking underneath](/blog/vector-search-in-your-kubernetes/who-runs-what.svg)

*Qdrant's components work inside one namespace, and everything beneath it stays with your team.*

BYOC settles where the data lives, and it makes your team the operator. The rest of this post sets out that work, so you can decide whether the data's location is worth it.

## Check Whether Managed Cloud Passes Your Security Review First

The table compares where each deployment runs and who does the work underneath it.

| | Managed Cloud | Hybrid Cloud (BYOC) | Private Cloud |
|---|---|---|---|
| **Data plane** | Qdrant-operated cloud (AWS, GCP, Azure) | Your Kubernetes | Your Kubernetes |
| **Kubernetes management** | Qdrant | Your team | Your team |
| **Node and Kubernetes patching** | Qdrant | Your team | Your team |
| **Infrastructure monitoring** | Qdrant | Your team monitors Kubernetes | Your team |
| **Qdrant's access to your data** | Restricted and audited | Telemetry and metadata only | None |
| **Air-gapped operation** | No | No | Yes |

Source: [Shared Responsibility](/documentation/shared-responsibility/). Hybrid Cloud is part of the Enterprise plan. If every byte has to stay on site, telemetry included, [Private Cloud](/documentation/private-cloud/) runs the same Operator with no connection to Qdrant.

If the questionnaire is your reason for BYOC, read Managed Cloud's answers to the same three questions before you take on a cluster:

- **Which cloud account holds the vectors?** Qdrant's, in the provider and region you pick. The trade is that Qdrant runs the data plane, the clusters that hold and serve your data ([Shared Responsibility](/documentation/shared-responsibility/)).
- **What can the vendor see?** Qdrant restricts and audits access to your data, and the [Trust Center](https://qdrant.to/trust-center) holds the reports: SOC 2 Type 2 on every Qdrant Cloud tier, and [HIPAA](/blog/soc-2-type-ii-hipaa/) on Standard and Premium. Premium adds private network connections, single sign-on for the Console, and disk encryption keys you manage in AWS KMS, GCP Cloud KMS, or Azure Key Vault ([Premium](/documentation/cloud-premium/)).
- **Who gets paged at 2 a.m.?** Qdrant, for the infrastructure. Qdrant commits to an uptime service level agreement (SLA) of 99.5% on Standard, and 99.9% on Premium or 99.95% for clusters across several availability zones (multi-AZ). That SLA covers Managed Cloud clusters. On Hybrid Cloud, your team designs for availability and meets it ([Premium](/documentation/cloud-premium/)).

> **Sapu** runs on Qdrant Cloud Premium to get reliability while its engineers stay on the product, and points to SOC 2 compliance when it tells prospective biotech licensees that the platform holding their data meets enterprise security standards. [Read the Sapu case study](/blog/case-study-sapu/)

Hybrid Cloud is the right call when the data has to stay in your own account and your team already runs Kubernetes in production. It fits teams such as:

- A team that runs open-source Qdrant on its own Helm chart and wants Qdrant to take over the database work
- A software company whose enterprise customers audit its data handling
- A team that keeps regulated documents in its own environment for retrieval-augmented generation (RAG) or search
- A team on a European provider, on-premises, or behind a proxy

If your reviewers accept Managed Cloud's answers, Qdrant runs the Kubernetes as well as the database, and your platform team's part shrinks to picking a provider and region and managing clusters from the Console.

## See Your Team's Work and Qdrant's Before You Commit to a Cluster

Qdrant runs each database job on a piece of the cluster your team provides, so the two lists in this section depend on each other.

![Each thing your team provides on the cluster pairs with a database job Qdrant runs on it: nodes and shard rebalancing, storage classes and backups, the Kubernetes distribution and upgrades, regional recovery and failover, component alerts and database alerts](/blog/vector-search-in-your-kubernetes/handoff.svg)

*Every database job on Qdrant's side starts from something your team keeps running.*

### Your Team Runs the Cluster

The 2 a.m. page for a failed node comes to your team. So does each item on this list, for as long as the cluster runs.

- **Kubernetes.** Run any standard-compliant distribution, in the cloud, on-premises, or at the edge, on x86_64 or ARM64 nodes ([Deployment Platforms](/documentation/hybrid-cloud/platform-deployment-options/)). Someone with `cluster-admin` access runs the installation, the namespace is fixed at onboarding, and your team patches the node operating system and Kubernetes from then on ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/), [Shared Responsibility](/documentation/shared-responsibility/)).
- **Nodes.** Your team adds them. The smallest Qdrant node needs 2 GiB of RAM, 0.5 vCPU, and 8 GiB of disk, plus room for the Hybrid Cloud components. Plan the pool so one database pod fits one node, with room for your replication factor and for a second cluster when you test a restore ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)).
- **Storage.** Provide Container Storage Interface (CSI) block storage, with a StorageClass created beforehand, volume expansion for online disk growth, and a VolumeSnapshotClass for backups ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)).
- **Network.** Open outbound port 443 to the hosts in the telemetry section, through your proxy if you use one. If your nodes pull only from internal registries, mirror Qdrant's images and Helm charts to your own registry and keep the mirror in sync ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)).
- **Monitoring.** Your team monitors Kubernetes. Build your own alerts on the Operator's metrics (port 9290) and the Cloud Agent's metrics (port 9090), so you hear about a stalled Agent, and collect the database logs with your own log system ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).
- **Recovery.** A restore stays in the Kubernetes cluster that holds the snapshot, so disaster recovery for that cluster, its storage, and its region is yours to design ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)).

> **FAZ** runs Qdrant in its own Azure Kubernetes Service environment and indexes more than 14 million vectors with daily ingest. [Read the FAZ case study](/blog/case-study-faz/)

If this list reads like work your team already does, Hybrid Cloud fits. If it reads like a second job, Managed Cloud runs the cluster for you, Kubernetes included.

### Qdrant Runs the Database

Start each job from the Console, the `qcloud` CLI, the Cloud API, or Terraform, and Qdrant carries it out through the Operator in your cluster ([Configure, Scale and Update](/documentation/hybrid-cloud/configure-scale-upgrade/)).

- **Upgrades.** You start a Qdrant version upgrade, and Qdrant runs it as a rolling restart while a replicated multi-node cluster keeps serving queries. A single-node cluster, or an unreplicated collection, pauses briefly while its pod restarts ([Configure, Scale and Update](/documentation/hybrid-cloud/configure-scale-upgrade/)).
- **Operator and Agent updates.** Qdrant applies them automatically as they ship, on Qdrant's schedule, and each update stays applied. Clear that with your change board before you start ([Shared Responsibility](/documentation/shared-responsibility/)).
- **Scaling.** When you add nodes, Qdrant rebalances shards across them, and on a multi-node cluster you reshard a live collection through the API ([Cluster Scaling](/documentation/cloud/cluster-scaling/)).
- **Backups and restores.** Set a backup schedule. Restore in place, which suspends the cluster and reverts its data and configuration to the backup, or restore into a new cluster to test recovery ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)).
- **Failover.** Qdrant runs database failover through the Operator, and your team covers failover for Kubernetes itself ([Shared Responsibility](/documentation/shared-responsibility/)).
- **Alerts.** Get the same fixed email alerts as Managed Cloud: an unhealthy cluster, a node out of memory, CPU throttling, too many collections, disk space, and a version outside the SLA. Qdrant sends them to the account owner (worth checking who that is before go-live) ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).

> **Bayer** moved from self-hosted Qdrant to Hybrid Cloud and has run a four-node cluster with roughly 135 million points for more than two years. "Self-hosting was already quite demanding for us. Our team is not that big, so we decided to use hybrid management." [Read the Bayer case study](/blog/case-study-bayer/)

Qdrant takes these database jobs in both deployments. The work underneath them is the part that changes: Managed Cloud takes it too, and Hybrid Cloud leaves it with your team.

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

> **Bazaarvoice** runs Qdrant Hybrid Cloud inside its own virtual private cloud (VPC) on Kubernetes, with 2.7 billion review vectors. [Read the Bazaarvoice case study](/blog/case-study-bazaarvoice/)

You set the controls on the data, and you keep them correct. Each backup follows the encryption rules of your StorageClass ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)). By default, database pods accept traffic only on ports 6333 and 6334 from inside the Kubernetes cluster, and you can widen or narrow that in the environment's network policies ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)). TLS and the API key secrets are cluster settings you control ([Configure, Scale and Update](/documentation/hybrid-cloud/configure-scale-upgrade/)). On AWS, Qdrant can set up a private link for the Agent's traffic to Qdrant Cloud ([Shared Responsibility](/documentation/shared-responsibility/)).

Hybrid Cloud changes the data's location, and your own controls on the cluster set its security posture. Ask Qdrant Sales for subprocessor status and the data processing and business associate terms that apply, in writing.

Take the table and the host list to your security team, and their review starts from exactly what Qdrant receives, where it goes, and which controls on the data your team now maintains.

## Choose the Deployment Your Team Can Carry

Back to the questionnaire. With Hybrid Cloud, the vectors sit in your cloud account, on your storage. Qdrant sees the telemetry list and only that. And the 2 a.m. page splits the way the work does: Qdrant runs database failover, and your team answers for the nodes ([Shared Responsibility](/documentation/shared-responsibility/)).

From here, the order of work is short:

1. Put Managed Cloud's answers in front of your security team first: restricted and audited access, private connections and your own disk encryption keys on Premium, and an uptime SLA from Qdrant.
2. If the data has to stay in your account, go through the list under "Your Team Runs the Cluster" and name an owner for each item.
3. Then size the first cluster with the [capacity planning](/documentation/capacity-planning/) page, and start with [Managed Cloud](/documentation/cloud/) or the Hybrid Cloud [setup](/documentation/hybrid-cloud/hybrid-cloud-setup/).

BYOC answers where the data lives. If Managed Cloud's answer to that question satisfies your reviewers, your team keeps its time for the platform, and the operator behind Qdrant's Operator is Qdrant.
