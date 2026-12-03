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

| Requirement | Deployment | Who Runs Kubernetes |
|---|---|---|
| Data stays in a chosen region | Managed Cloud, where it offers that region | Qdrant |
| Data stays in your own cloud account | Hybrid Cloud | Your team |
| The cluster stays fully isolated | Private Cloud, air-gapped if you need it | Your team |

Hybrid Cloud and Private Cloud both make your team responsible for a Kubernetes cluster, which is why the [Qdrant Beginner Course](/course/beginners/) starts teams on Managed Cloud and saves the Kubernetes modes for data requirements that call for them ([Where It Runs](/course/beginners/module-4/where-it-runs/), [Shared Responsibility](/documentation/shared-responsibility/)).

Hybrid Cloud fits the middle row: your vectors stay in your account, and your team runs the Kubernetes cluster that Qdrant works inside, from patching nodes to recovering from the loss of a region.

## Know What Qdrant Sees and Changes in Your Cluster

Onboarding installs the Operator, the Cloud Agent, and the Prometheus Agent in a namespace you choose, and installing them takes cluster-admin access ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). From then on, Hybrid Cloud needs outbound connections on port 443 only: its components reach grpc.cloud.qdrant.io and api.cloud.qdrant.io, and your nodes pull Qdrant's images and charts unless you mirror them. This table splits what stays from what Qdrant Cloud receives ([Hybrid Cloud](/documentation/hybrid-cloud/)):

| Stays in Your Cluster | Sent to Qdrant Cloud |
|---|---|
| Vectors and payloads, on your storage | Health, resource use, and metrics of the databases and Qdrant's components |
| Backups, as volume snapshots in your cloud account | Cluster details: node count and capacity, storage and snapshot classes, Kubernetes distribution and version |
| API keys | Database details: collection names and configuration, and counts of vectors, queries, and indexing operations |
| Database logs | Kubernetes operations and scheduling events for the databases and Qdrant's components |

Management instructions travel the other way. The Cloud Agent acts on them inside its namespace: it creates, updates, and deletes your Qdrant clusters, and Qdrant's built-in Helm controller keeps the Operator and Agent on the versions Qdrant ships. [TODO: the agent's permissions after installation, pending sign-off]

[TODO: how customers review each change, pending sign-off] To see each change as it lands, turn on Kubernetes audit logging for the Qdrant namespace and alert on changes to its network policies. When your review calls for a cluster that stays fully isolated, Private Cloud runs the same Operator, air-gapped if you need it ([Hybrid and Private Cloud](/documentation/hybrid-private-cloud/)).

If the connection drops, [TODO: what keeps running while disconnected, pending sign-off]. Your team owns the alert for this: the Agent's own metrics cover its connection to Qdrant Cloud ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).

With the table, the hosts, and the agent's scope in writing, your security team reviews every action Qdrant takes in the cluster, and your platform team knows which alerts to build itself.

## Assign an Owner to Every Operations Job

Your team adds the nodes, and every database job Qdrant runs depends on something your team keeps running ([Configure, Scale and Upgrade](/documentation/hybrid-cloud/configure-scale-upgrade/)). This table pairs them:

| Job | Your Team | Qdrant |
|---|---|---|
| Kubernetes | Runs the cluster and patches the nodes and Kubernetes | Runs the databases inside it |
| Operator and Agent | Clears their updates with its change board | Applies updates on its own schedule and keeps them applied |
| Qdrant versions | Starts each version update | Runs a rolling restart that keeps replicated multi-node clusters serving |
| Scaling | Adds nodes and disk | Scales clusters onto them and rebalances shards |
| Backups | Provides the VolumeSnapshotClass and plans recovery from losing the cluster or its region | Runs the schedule, and restores in place or into a new cluster |
| Monitoring | Monitors Kubernetes and alerts on the Operator's and Agent's metrics | Emails fixed alerts to the account owner |
| Availability | Sets the availability target and meets it | Provides 24x7 support on Premium; its uptime SLA covers Managed Cloud |

Sources: [Backup and Restore](/documentation/hybrid-cloud/backup-restore/), [Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/), [Premium](/documentation/cloud-premium/).

If you run Argo CD or Flux, manage Qdrant clusters through Terraform or the Cloud API, and leave the Operator and Agent to Qdrant's built-in Helm controller. [TODO: Argo CD and Flux sync settings, pending sign-off] Check who the account owner is before go-live, since Qdrant's alert emails go there.

Put a name in your team's column for every row before the first cluster goes live, because any row still waiting for a name is a job that Managed Cloud runs for you.

## Prepare Your Cluster for a Stateful Database

Qdrant stores each node's data on its own volume and keeps a cluster serving through a node restart when the collections have replicas. This checklist covers what a stateful database asks of your cluster:

- **Storage:** a CSI driver with block storage, volume expansion, and snapshots, plus a VolumeSnapshotClass created before the first cluster ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Pick each cluster's storage and snapshot classes on purpose, and set IOPS and throughput where your storage supports it.
- **Headroom:** Hybrid Cloud reserves 20% of each database pod's CPU and memory for system components, so plan capacity from the rest, and pick a shard count that's a multiple of your node count so every node carries an even share ([Capacity Planning](/documentation/capacity-planning/)).
- **Network:** open outbound port 443 to the hosts, through your proxy if you use one, and mirror Qdrant's images and charts for nodes that pull from internal registries. If you change the default network policies, keep port 6335 open between a cluster's pods for node-to-node traffic.
- **Scheduling:** set node selectors and tolerations in the environment for the Operator, Agent, and monitoring, and in each cluster's scheduling options for its database pods.
- **Node maintenance:** roll nodes one at a time and let replicas recover before the next, whether Karpenter, EKS Auto Mode, or a node pool upgrade drives it. [TODO: disruption budgets, pending sign-off]
- **Monitoring:** scrape the Operator on port 9290, the Cloud Agent on 9090, and each database on 6333, plus kube-state-metrics for the namespace's pods and volumes ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).
- **Teardown:** delete the clusters first, then the environment, then run the cleanup script.

Pass this checklist and Qdrant starts with the disks, headroom, and network it needs, while your on-call team starts with the metrics to act on trouble early.

## Clear the Security Review with Answers in Writing

These steps take the review from questions to sign-off:

1. Share the table of what stays and what's sent, the hosts, and the agent's scope with your security team, and ask us how long Qdrant keeps telemetry.
2. Walk the checklist with your platform team.
3. Size the first cluster with [Capacity Planning](/documentation/capacity-planning/), then run the [setup](/documentation/hybrid-cloud/hybrid-cloud-setup/).

Qdrant's Operator runs the database wherever your cluster lives, so the deployment that fits is the one whose Kubernetes column names a team you already have.
