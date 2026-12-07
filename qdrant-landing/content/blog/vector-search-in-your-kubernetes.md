---
draft: false
title: "Best Practices for Running Vector Search in Your Own Kubernetes"
short_description: "Hybrid Cloud keeps your vectors in your own cloud account: Qdrant runs upgrades, scaling, and backups, and your team runs the Kubernetes cluster underneath it."
description: "Best practices for running Qdrant in your own Kubernetes with Hybrid Cloud: what stays in your cluster, what Qdrant Cloud receives and can change, who runs each job, and how to prepare the cluster."
preview_image: /blog/vector-search-in-your-kubernetes/preview/social_preview.jpg
social_preview_image: /blog/vector-search-in-your-kubernetes/preview/social_preview.jpg
date: 2026-11-30T00:00:00.000Z
author: Meina Ghafouri
featured: false
tags:
  - hybrid cloud
  - kubernetes
  - managed cloud
  - private cloud
  - platform engineering
  - best practices
---

Hybrid Cloud keeps your vectors in your own cloud account: Qdrant runs upgrades, scaling, and backups, and your team runs the Kubernetes cluster underneath it.

## Match Your Data Requirement to the Right Deployment

"It has to run in our own cloud" can mean different things to a security team, and each meaning points to a different deployment and a different team running Kubernetes:

| Requirement | Deployment | Kubernetes Owner |
|---|---|---|
| Data stays in a chosen region | Managed Cloud, where it offers that region | Qdrant |
| Data stays in your own cloud account | Hybrid Cloud | Your team |
| The cluster stays fully isolated | Private Cloud, air-gapped if you need it | Your team |

On Hybrid Cloud, your team runs Kubernetes, from patching the nodes to recovering the cluster and its storage after a disaster ([Shared Responsibility](/documentation/shared-responsibility/)). Private Cloud asks the same of your team, so the [Qdrant Beginner Course](/course/beginners/) recommends a Kubernetes mode only when a data requirement calls for one ([Where It Runs](/course/beginners/module-4/where-it-runs/)).

Every Hybrid Cloud environment reports to one control plane that Qdrant runs, cloud.qdrant.io, in AWS us-east-1. When your rules keep everything in one region, the control plane included, Private Cloud fits those rules.

The deployment that fits is the one whose Kubernetes column names a team you already have.

## Know What Qdrant Sees and Changes in Your Cluster

Onboarding installs Qdrant's Operator, Cloud Agent, and Prometheus Agent in a namespace you choose. Installing them takes cluster-admin access ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). From then on, Hybrid Cloud needs outbound HTTPS connections only: to the Qdrant Cloud hosts listed in [Network Requirements](/documentation/hybrid-cloud/#network-requirements), and to Qdrant's image registry or your own mirror of it. This table splits the data that stays in your cluster from the data Qdrant Cloud receives ([Hybrid Cloud](/documentation/hybrid-cloud/)):

| In Your Cluster | To Qdrant Cloud |
|---|---|
| Vectors and payloads, on your storage | Health, resource use, and metrics of the databases and Qdrant's components |
| Backups, as volume snapshots in your cloud account | Cluster details: node count and capacity, storage and snapshot classes, Kubernetes distribution and version |
| API keys, as Kubernetes secrets | Database details: collection names and configuration, and counts of vectors, queries, and indexing operations |
| Database logs | Kubernetes operations and scheduling events for the databases and Qdrant's components |

Management instructions travel the other way: the Cloud Agent polls Qdrant Cloud for them on a timer. It creates, updates, and deletes your Qdrant clusters in the Qdrant namespace, and its built-in Helm controller keeps the Operator and Agent on the versions Qdrant ships. The Operator works inside that namespace with least-privilege permissions ([Shared Responsibility](/documentation/shared-responsibility/)). To list the Operator's current permissions, run `kubectl get role -n <your-qdrant-namespace>`. The Agent installs and upgrades Qdrant's components, so it also holds cluster-wide permissions.

When a poll fails, your clusters keep serving traffic. Configuration changes wait for the next successful poll, as do telemetry and status updates. That includes a change to the secret that holds a cluster's API key. To catch a run of failed polls, alert on the Agent's metrics when its failed calls to Qdrant Cloud keep rising or its successful calls stop ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).

Every change the Agent and Operator make lands in your cluster, where your team can see it. To track each one, turn on Kubernetes audit logging and filter by the Agent's and Operator's service accounts. If Qdrant's control plane were ever compromised, an attacker could make the changes those permissions allow. When your review calls for full isolation, Private Cloud runs the same Operator ([Hybrid and Private Cloud](/documentation/hybrid-private-cloud/)).

With the data table, the network requirements, and the scope of the Agent and Operator in writing, your security team reviews every action Qdrant takes in the cluster, and your platform team knows which alerts to build itself.

## Assign an Owner to Every Operations Job

Your team adds the nodes, and every database job Qdrant runs depends on something your team keeps running ([Configure, Scale and Upgrade](/documentation/hybrid-cloud/configure-scale-upgrade/)). This table names both sides of each job:

| Job | Your Team | Qdrant |
|---|---|---|
| Kubernetes | Runs the cluster and patches the nodes and Kubernetes | Runs the databases inside it |
| Operator and Agent | Clears their updates with its change board | Applies updates on its own schedule and keeps them applied |
| Argo CD or Flux | Manages Qdrant clusters through Terraform or the Cloud API, leaves the Operator and Agent to Qdrant's built-in Helm controller, and keeps the resources Qdrant manages out of its syncs | Keeps the Operator and Agent on the versions it ships |
| Qdrant versions | Starts each version update | Runs a rolling restart that keeps replicated multi-node clusters serving traffic |
| Scaling | Adds nodes and disk | Scales clusters onto them and rebalances shards |
| Backups | Sets up volume snapshots and plans recovery from losing the cluster or its region | Runs the schedule, and restores in place or into a new cluster ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)) |
| Monitoring | Monitors Kubernetes, alerts on the Operator's and Agent's metrics, and confirms the account owner before go-live, since Qdrant's alert emails go there | Emails fixed alerts to the account owner |
| Availability | Sets the availability target and meets it | Provides 24x7 support on [Premium](/documentation/cloud-premium/); its uptime SLA covers Managed Cloud |
| Support tickets | Attaches the support bundle, which collects the environment's metadata and leaves user data and API keys in the cluster ([Troubleshooting](/documentation/hybrid-cloud/troubleshooting/)) | Asks for the bundle on every Hybrid Cloud ticket |

Put a name in your team's column for every row before the first cluster goes live, because any row still waiting for a name is a job that Managed Cloud runs for you.

## Prepare Your Cluster for a Stateful Database

Qdrant stores each node's data on its own volume and keeps a cluster serving traffic through a node restart when the collections have replicas. This checklist covers what a stateful database asks of your cluster, in the order you meet it: before the install, while it runs, and at teardown.

- **Environments:** run one Hybrid Cloud environment per Kubernetes cluster, so dev, staging, and prod each get a cluster of their own.
- **Storage:** a CSI driver with block storage, volume expansion, and snapshots, plus a VolumeSnapshotClass created before the first cluster ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Choose each cluster's storage and snapshot classes deliberately. Set IOPS and throughput where your storage supports it.
- **Network:** open outbound HTTPS to the hosts in Network Requirements, through your proxy if you use one. Mirror Qdrant's images and charts for nodes that pull from internal registries. If you change the default network policies, keep the traffic between a cluster's database pods open ([Configure Network Policies](/documentation/hybrid-cloud/networking-logging-monitoring/#configure-network-policies)).
- **Scheduling:** set node selectors and tolerations in the environment for the Operator, Agent, and monitoring, and in each cluster's scheduling options for its database pods.
- **Headroom:** Hybrid Cloud reserves part of each database pod's CPU and memory for system components ([Resource Reservation](/documentation/hybrid-cloud/configure-scale-upgrade/#resource-reservation)). Plan capacity from the rest. Pick a shard count that's a multiple of your node count, so every node carries an even share ([Shard Count](/documentation/capacity-planning/#shard-count)).
- **Monitoring:** scrape the Operator, the Cloud Agent, the cluster exporter for every database pod, and kube-state-metrics for the namespace's pods and volumes, on the endpoints listed in [Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/#monitoring).
- **Node maintenance:** drain nodes one at a time and let replicas recover before you drain the next, whether Karpenter, EKS Auto Mode, or a node pool upgrade drives it. The Operator sets a PodDisruptionBudget for each cluster that lets one pod go down at a time. You can change it per cluster ([Operator Configuration](/documentation/hybrid-cloud/operator-configuration/)). A cluster with a single replica goes offline while its node drains, so replicate the collections that need to keep serving traffic.
- **Teardown:** delete the clusters first, then the environment, then run the cleanup script.

A cluster that passes this checklist gives Qdrant the disks, headroom, and network it needs and gives your on-call team the metrics to act on trouble early.

## Clear the Security Review with Answers in Writing

These steps take the review from questions to sign-off:

1. Share the data table, the network requirements, and the control plane's location with your security team.
2. Add the Agent's and Operator's scope and your audit logging plan.
3. Attach the jobs table with a name in every row of your team's column.

After sign-off, go through the checklist with your platform team, size the first cluster with [Capacity Planning](/documentation/capacity-planning/), and run the [setup](/documentation/hybrid-cloud/hybrid-cloud-setup/).

Go live once every job on your team's side has an owner and your security team has reviewed in writing everything Qdrant does in the cluster.
