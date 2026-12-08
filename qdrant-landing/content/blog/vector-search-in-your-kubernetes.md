---
draft: false
title: "Best Practices for Running Vector Search in Your Own Kubernetes"
short_description: "Hybrid Cloud keeps your vectors in your own cloud account: you manage your clusters from the Qdrant Cloud Console, Qdrant's Operator applies each change, and your team runs the Kubernetes cluster underneath it."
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

"It has to run in our own cloud" can mean different things to a security team, and each meaning points to a different deployment.

Hybrid Cloud keeps your vectors in your own cloud account: you manage your clusters from the Qdrant Cloud Console, Qdrant's Operator applies each change, and your team runs the Kubernetes cluster underneath it. This post shows which deployment fits your requirement, what Qdrant sees and changes in your cluster, who owns each operations job, what your security review needs for sign-off, and how to prepare the cluster.

## Match Your Data Requirement to the Right Deployment

This table matches each meaning of "our own cloud" to a deployment and to the team that runs Kubernetes there:

| Requirement | Deployment | Kubernetes Owner |
|---|---|---|
| Data stays in a chosen region | Managed Cloud, where it offers that region | Qdrant |
| Data stays in your own cloud account | Hybrid Cloud | Your team |
| The cluster stays fully isolated | Private Cloud, air-gapped if you need it | Your team |

On Hybrid Cloud, your team runs Kubernetes, from patching the nodes to recovering the cluster and its storage after a disaster ([Shared Responsibility](/documentation/shared-responsibility/)). Private Cloud asks the same of your team, so the [Qdrant Beginner Course](/course/beginners/) recommends a Kubernetes mode only when a data requirement calls for one ([Where It Runs](/course/beginners/module-4/where-it-runs/)).

Every Hybrid Cloud environment reports to one control plane that Qdrant runs, cloud.qdrant.io, in AWS us-east-1. When your rules keep everything in one region, the control plane included, Private Cloud fits those rules.

Once you know which requirement your security team means, you can pick the deployment whose Kubernetes Owner column names a team you already have.

## Know What Qdrant Sees and Changes in Your Cluster

Hybrid Cloud sends telemetry and metadata about your cluster to Qdrant Cloud and takes management instructions from it, and both travel over connections that your cluster opens. Onboarding installs Qdrant's Operator, Cloud Agent, and Prometheus Agent in a namespace you choose. Installing them takes cluster-admin access ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). From then on, Hybrid Cloud needs outbound HTTPS connections only: to the Qdrant Cloud hosts listed in [Network Requirements](/documentation/hybrid-cloud/#network-requirements), and to Qdrant's image registry or your own mirror of it. This table splits the data that stays in your cluster from the data Qdrant Cloud receives ([Hybrid Cloud](/documentation/hybrid-cloud/)):

| In Your Cluster | To Qdrant Cloud |
|---|---|
| Vectors and payloads, on your storage | Health, resource use, and metrics of the databases and Qdrant's components |
| Backups, as volume snapshots in your cloud account | Cluster details: node count and capacity, storage and snapshot classes, Kubernetes distribution and version |
| API keys, as Kubernetes secrets | Database details: collection names and configuration, and counts of vectors, queries, and indexing operations |
| Database logs | Kubernetes operations and scheduling events for the databases and Qdrant's components |

Management instructions travel the other way: the Cloud Agent polls Qdrant Cloud for them on a timer. It creates, updates, and deletes your Qdrant clusters in the Qdrant namespace, and its built-in Helm controller keeps the Operator and Agent on the versions Qdrant ships. Change a cluster in the Qdrant Cloud Console or with the qcloud CLI: the Operator reconciles each cluster continuously and reverts most edits made directly with `kubectl`. The Operator works inside that namespace with least-privilege permissions ([Shared Responsibility](/documentation/shared-responsibility/)). To list the Operator's current permissions, run `kubectl get role -n <your-qdrant-namespace>`. The Agent installs and upgrades Qdrant's components, so it also holds cluster-wide permissions.

Every change the Agent and Operator make lands in your cluster, where your team can see it. To track each one, turn on Kubernetes audit logging and filter by the Agent's and Operator's service accounts. When your review calls for full isolation, Private Cloud runs the same Operator ([Hybrid and Private Cloud](/documentation/hybrid-private-cloud/)).

When a poll fails, your clusters keep serving traffic. Configuration changes wait for the next successful poll, as do telemetry and status updates. A change to the secret that holds a cluster's API key waits too. To catch a run of failed polls, alert on the Agent's metrics when its failed calls to Qdrant Cloud keep rising or its successful calls stop ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).

With the data table, the network requirements, and the Agent's and Operator's scope in writing, your security team can review every action Qdrant takes in your cluster.

## Assign an Owner to Every Operations Job

Every database job Qdrant runs depends on something your team keeps running ([Configure, Scale and Upgrade](/documentation/hybrid-cloud/configure-scale-upgrade/)). This table names both sides of each job:

| Job | Your Team | Qdrant |
|---|---|---|
| Kubernetes | Runs the cluster and patches the nodes and Kubernetes | Runs the databases inside it |
| Operator and Agent | Clears their updates with its change board | Applies updates on its own schedule and keeps them applied |
| Argo CD or Flux | Manages Qdrant clusters through Terraform or the Cloud API, leaves the Operator and Agent to Qdrant's built-in Helm controller, and keeps the resources Qdrant manages out of its syncs | Keeps the Operator and Agent on the versions it ships |
| Qdrant versions | Starts each version update | Runs a rolling restart that keeps replicated multi-node clusters serving traffic |
| Scaling | Adds nodes and disk | Scales clusters onto them and rebalances shards |
| Backups | Sets up volume snapshots, schedules the backups, and plans recovery from losing the cluster or its region | Takes each backup on the schedule you set, and restores in place or into a new cluster ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)) |
| Monitoring | Monitors Kubernetes, alerts on the Operator's and Agent's metrics, and confirms the account owner before go-live, since Qdrant's alert emails go there | Emails fixed alerts to the account owner |
| Availability | Sets the availability target and meets it | Provides 24x7 support on [Premium](/documentation/cloud-premium/); its uptime SLA covers Managed Cloud |
| Support tickets | Attaches the support bundle, which collects the environment's metadata and leaves user data and API keys in the cluster ([Troubleshooting](/documentation/hybrid-cloud/troubleshooting/)) | Asks for the bundle on every Hybrid Cloud ticket |

Name an owner on your team for every row before the first cluster goes live. If a row stays open, that job fits Managed Cloud, where Qdrant runs it for you.

## Clear the Security Review with Answers in Writing

These steps take the review from questions to sign-off:

1. Share the data table, the network requirements, and the control plane's location with your security team.
2. Add the Agent's and Operator's scope and your audit logging plan.
3. Attach the jobs table with a name in every row of your team's column.

With everything Qdrant does in the cluster reviewed in writing and an owner named for every job on your team's side, your security team has what it needs to sign off.

## Prepare Your Cluster for a Stateful Database

After sign-off, go through this checklist with your platform team. Qdrant stores each node's data on its own volume, so the checklist covers what a stateful database asks of your cluster, in the order you meet it: before the install, while it runs, and at teardown.

Before the install:

- **Environments:** run one Hybrid Cloud environment per Kubernetes cluster, so dev, staging, and prod each get a cluster of their own.
- **Storage:** use a CSI driver with block storage, volume expansion, and snapshots, and create a VolumeSnapshotClass before the first cluster ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Choose each cluster's storage and snapshot classes deliberately. Set IOPS and throughput where your storage supports it.
- **Network:** open outbound HTTPS to the hosts in Network Requirements, through your proxy if you use one. Mirror Qdrant's images and charts for nodes that pull from internal registries. If you change the default network policies, keep the traffic between a cluster's database pods open ([Configure Network Policies](/documentation/hybrid-cloud/networking-logging-monitoring/#configure-network-policies)).
- **Scheduling:** set node selectors and tolerations in the environment for the Operator, Agent, and monitoring, and in each cluster's scheduling options for its database pods.
- **Headroom:** Hybrid Cloud reserves part of each database pod's CPU and memory for system components ([Resource Reservation](/documentation/hybrid-cloud/configure-scale-upgrade/#resource-reservation)). Plan capacity from the rest. Pick a shard count that's a multiple of your node count, so every node carries an even share ([Shard Count](/documentation/capacity-planning/#shard-count)).

While it runs, and at teardown:

- **Monitoring:** scrape the Operator, the Cloud Agent, the cluster exporter for every database pod, and kube-state-metrics for the namespace's pods and volumes, on the endpoints listed in [Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/#monitoring).
- **Node maintenance:** drain nodes one at a time and let replicas recover before you drain the next, whether Karpenter, EKS Auto Mode, or a node pool upgrade drives it. The Operator sets a PodDisruptionBudget for each cluster that lets one pod go down at a time. You can change it per cluster ([Operator Configuration](/documentation/hybrid-cloud/operator-configuration/)). A cluster with a single replica goes offline while its node drains, so replicate the collections that need to keep serving traffic.
- **Teardown:** delete the clusters first, then the environment, then run [the cleanup script](/documentation/hybrid-cloud/hybrid-cloud-setup/#deleting-a-hybrid-cloud-environment).

After the checklist, size the first cluster with [Capacity Planning](/documentation/capacity-planning/) and run the [setup](/documentation/hybrid-cloud/hybrid-cloud-setup/).

Go live once your cluster passes this checklist: it has the disks, headroom, and network a stateful database needs, and the metrics that let your on-call team act on trouble early.

