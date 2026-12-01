---
draft: false
title: "Smooth Operator: Running Vector Search in Your Own Kubernetes"
short_description: "BYOC keeps your vector data in your own cloud account and your platform team on call for the cluster. See what your team runs and what Qdrant runs."
description: "Bring your own cloud (BYOC) keeps vector data in your account, and your platform team keeps the cluster underneath it. See what your team runs and what Qdrant runs in Hybrid Cloud, and the exact telemetry Qdrant receives."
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

BYOC settles where the data lives, and it makes your team the operator. The rest of this post sets out the work job by job, with your team's part beside Qdrant's.

## Choose Hybrid Cloud When Your Team Already Runs Kubernetes

The table compares where each deployment runs and who does the work underneath it.

| | Managed Cloud | Hybrid Cloud (BYOC) | Private Cloud |
|---|---|---|---|
| **Data plane** | Qdrant-operated cloud (AWS, GCP, Azure) | Your Kubernetes | Your Kubernetes |
| **Kubernetes management** | Qdrant | Your team | Your team |
| **Node and Kubernetes patching** | Qdrant | Your team | Your team |
| **Infrastructure monitoring** | Qdrant | Your team monitors Kubernetes | Your team |
| **Qdrant's access to your data** | Restricted and audited | Telemetry and metadata only | None |
| **Air-gapped operation** | No | No | Yes |

Source: [Shared Responsibility](/documentation/shared-responsibility/). Hybrid Cloud is part of the Enterprise plan.

Hybrid Cloud is the right call when the data has to stay in your own account and your team already runs Kubernetes in production. It fits teams such as:

- A team that runs open-source Qdrant on its own Helm chart and wants Qdrant to take over the database work
- A software company whose enterprise customers audit its data handling
- A team that keeps regulated documents in its own environment for retrieval-augmented generation (RAG) or search
- A team on a European provider, on-premises, or behind a proxy

> **FAZ** runs Qdrant in its own Azure Kubernetes Service environment and indexes more than 14 million vectors with daily ingest. [Read the FAZ case study](/blog/case-study-faz/)

Another deployment suits these teams:

- **A Kubernetes team that's still forming:** Managed Cloud runs the infrastructure as well as the database, and Premium adds private network connections ([Shared Responsibility](/documentation/shared-responsibility/)).
- **Every byte stays on site, telemetry included:** Private Cloud runs the same Operator, air-gapped from the Qdrant Cloud Console ([Private Cloud](/documentation/private-cloud/)).
- **Comfortable scripting operations yourself:** open source on the Helm chart, with community support ([Installation](/documentation/installation/)).

Both conditions matter: the data has to stay, and the team has to be there to run what it stays on.

## See Your Team's Work and Qdrant's Before You Commit to a Cluster

Start each database job from the Console, the `qcloud` CLI, the Cloud API, or Terraform, and Qdrant carries it out through the Operator in your cluster ([Configure, Scale and Update](/documentation/hybrid-cloud/configure-scale-upgrade/)). Each of those jobs runs on a piece of the cluster your team provides, so the work comes in pairs.

![Each thing your team provides on the cluster pairs with a database job Qdrant runs on it: nodes and shard rebalancing, storage classes and backups, the Kubernetes distribution and upgrades, regional recovery and failover, component alerts and database alerts](/blog/vector-search-in-your-kubernetes/handoff.svg)

*Every database job on Qdrant's side starts from something your team keeps running.*

- **Kubernetes and upgrades.** Your team runs a standard-compliant distribution, in the cloud, on-premises, or at the edge, and patches the nodes and Kubernetes from the install onward ([Deployment Platforms](/documentation/hybrid-cloud/platform-deployment-options/), [Shared Responsibility](/documentation/shared-responsibility/)). When you start a Qdrant version upgrade, Qdrant runs it as a rolling restart while a replicated multi-node cluster keeps serving queries. A single-node cluster pauses briefly. Operator and Agent updates arrive on Qdrant's schedule and stay applied, so clear that with your change board first ([Configure, Scale and Update](/documentation/hybrid-cloud/configure-scale-upgrade/)).
- **Nodes and scaling.** Your team adds the nodes. The smallest Qdrant node needs 2 GiB of RAM, 0.5 vCPU, and 8 GiB of disk, and the pool needs room for your replication factor and for a second cluster when you test a restore ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Qdrant then rebalances shards across the nodes you add ([Cluster Scaling](/documentation/cloud/cluster-scaling/)).
- **Storage and backups.** Your team provides Container Storage Interface (CSI) block storage, with a StorageClass, volume expansion, and a VolumeSnapshotClass ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Qdrant runs the backup schedule you set, and restores in place, which suspends the cluster, or into a new cluster to test recovery ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)).
- **Network.** Your team opens outbound port 443 to the hosts in the telemetry section, through your proxy if you use one, and mirrors Qdrant's images and Helm charts if your nodes pull only from internal registries ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Qdrant's components do the rest from inside their namespace.
- **Monitoring and alerts.** Your team monitors Kubernetes, and builds its own alerts on the Operator's metrics (port 9290) and the Cloud Agent's metrics (port 9090). Qdrant sends the same fixed email alerts as Managed Cloud, such as an unhealthy cluster or a node out of memory, to the account owner (worth checking who that is before go-live) ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).
- **Recovery and availability.** Qdrant runs database failover through the Operator. A restore stays in the Kubernetes cluster that holds the snapshot, so disaster recovery for that cluster, its storage, and its region is your team's to design ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)). Qdrant's uptime service level agreement (SLA) covers Managed Cloud clusters, so on Hybrid Cloud your team sets the availability target and meets it ([Premium](/documentation/cloud-premium/)).

> **Bayer** moved from self-hosted Qdrant to Hybrid Cloud and has run a four-node cluster with roughly 135 million points for more than two years. "Self-hosting was already quite demanding for us. Our team is not that big, so we decided to use hybrid management." [Read the Bayer case study](/blog/case-study-bayer/)

If your team's half of each pair reads like work it already does, Hybrid Cloud fits. If it reads like a second job, that is worth knowing before the install.

## Keep Your Vectors, Keys, and Backups in Your Own Cluster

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

## Clear Your Security Review and Size Your First Cluster

Back to the questionnaire. The vectors sit in your cloud account, on your storage. Qdrant sees the telemetry list and only that. And the 2 a.m. page splits the way the work does: Qdrant runs database failover, and your team answers for the nodes ([Shared Responsibility](/documentation/shared-responsibility/)).

From here, the order of work is short:

1. Read that page with your security team, and share the telemetry list and the host list with them.
2. Go through your team's half of each pair and name an owner for it.
3. Size the first cluster with the [capacity planning](/documentation/capacity-planning/) page, then run the [setup](/documentation/hybrid-cloud/hybrid-cloud-setup/).

Qdrant's Operator runs the database wherever the cluster lives. The decision that belongs to your team is who operates everything underneath it.
