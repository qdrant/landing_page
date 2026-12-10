---
draft: false
title: "Run Vector Search on Kubernetes with Qdrant Hybrid Cloud"
short_description: "Run Qdrant on your own Kubernetes with Hybrid Cloud: your vectors stay in your cloud account, you manage clusters from the Qdrant Cloud Console, and your team runs Kubernetes underneath."
description: "Run Qdrant vector search on your own Kubernetes with Hybrid Cloud: when it fits, what Qdrant sees and changes in your cluster, who runs each job, the answers your security review needs, and how to prepare the cluster."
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
Qdrant Hybrid Cloud runs Qdrant clusters on your own Kubernetes. You manage the clusters from the Qdrant Cloud Console while your vectors stay in your cloud account. Qdrant's Operator applies each change you make, and your team runs Kubernetes underneath.

Use this guide to match your data requirement to a deployment, track the data Qdrant receives and the changes it makes, assign an owner to every operations job, answer your security review in writing, and prepare your cluster.

## Match Your Data Requirement to the Right Deployment

Security teams mean different things by "it has to run in our own cloud." This table matches each meaning to a deployment and to the team that runs Kubernetes there:

| Requirement | Deployment | Kubernetes Owner |
|---|---|---|
| Data stays in a chosen region | Managed Cloud, where it offers that region | Qdrant |
| Data stays in your own cloud account | Hybrid Cloud | Your team |
| The cluster stays fully isolated | Private Cloud, air-gapped if you need it | Your team |

On Hybrid Cloud, your team runs Kubernetes, from patching the nodes to recovering the cluster and its storage after a disaster ([Shared Responsibility](/documentation/shared-responsibility/)). Private Cloud asks the same of your team, so choose a Kubernetes deployment when a data requirement calls for one ([Where It Runs](/course/beginners/module-4/where-it-runs/)).

Every Hybrid Cloud environment reports to one control plane that Qdrant runs, cloud.qdrant.io, in AWS us-east-1. When your rules keep everything in one region, the control plane included, Private Cloud fits those rules and runs the same Operator ([Hybrid and Private Cloud](/documentation/hybrid-private-cloud/)).

Pick the row that matches your security team's requirement, then check that its Kubernetes Owner is a team you already have.

## Track the Data Qdrant Receives and the Changes It Makes

Once Hybrid Cloud fits your requirement, onboard your Kubernetes cluster with cluster-admin access ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Onboarding installs three Qdrant components in a namespace you choose:

- **Operator:** runs your Qdrant clusters in that namespace and keeps reconciling each one to its definition.
- **Cloud Agent:** connects the environment to Qdrant Cloud. It reports status, polls Qdrant Cloud for management instructions on a timer, and creates, updates, and deletes your clusters.
- **Prometheus Agent:** collects metrics from the databases and Qdrant's components and forwards them to Qdrant Cloud for monitoring and alerting.

From then on, your cluster opens every connection Hybrid Cloud needs, all outbound HTTPS: to the Qdrant Cloud hosts listed in [Network Requirements](/documentation/hybrid-cloud/#network-requirements), and to Qdrant's image registry or your own mirror of it. This table splits the data that stays in your cluster from the data Qdrant Cloud receives ([Hybrid Cloud](/documentation/hybrid-cloud/)):

| In Your Cluster | To Qdrant Cloud |
|---|---|
| Vectors and payloads, on your storage | Health, resource use, and metrics of the databases and Qdrant's components |
| Backups, as volume snapshots in your cloud account | Cluster details: node count and capacity, storage and snapshot classes, Kubernetes distribution and version |
| API keys, as Kubernetes secrets | Database details: collection names and configuration, and counts of vectors, queries, and indexing operations |
| Database logs | Kubernetes operations and scheduling events for the databases and Qdrant's components |

The Cloud Agent's built-in Helm controller keeps the Operator and Cloud Agent on the versions Qdrant ships. Change a cluster in the Qdrant Cloud Console or with the Qdrant Cloud CLI (`qcloud`), because the Operator reverts most edits made directly with `kubectl`. The Operator works inside the Qdrant namespace with least-privilege permissions ([Shared Responsibility](/documentation/shared-responsibility/)). To list them, run `kubectl get role -n <your-qdrant-namespace>`. The Cloud Agent installs and upgrades Qdrant's components, so it also holds cluster-wide permissions.

<!-- CLOUD TEAM CHECK (Anton Antonov, Hybrid Cloud agent permissions): confirm the public wording for the Cloud Agent's cluster-wide permissions, and whether to name what stays namespace-scoped (secrets, configmaps, workloads) and how a reader checks which permission mode their environment runs. Keep this sentence as is until he answers. -->

When a poll fails, your clusters keep serving traffic. Configuration changes, telemetry, and status updates wait for the next successful poll, and so does a change to the secret that holds a cluster's API key. To catch a run of failed polls, alert on the Cloud Agent's metrics when its failed calls to Qdrant Cloud keep rising or its successful calls stop ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).

Every change the Cloud Agent and Operator make lands in your cluster, so your team can track each one: turn on Kubernetes audit logging and filter by the two components' service accounts.

## Assign an Owner to Every Operations Job

Every database job Qdrant runs depends on something your team keeps running ([Configure, Scale and Upgrade](/documentation/hybrid-cloud/configure-scale-upgrade/)). This table names both sides of each job:

| Job | Your Team | Qdrant |
|---|---|---|
| Kubernetes | Runs the cluster and patches the nodes and Kubernetes | Runs the databases inside it |
| Operator and Cloud Agent | Clears their updates with its change board | Applies updates on its own schedule and keeps them applied |
| Argo CD or Flux | Manages Qdrant clusters through Terraform or the Cloud API, leaves the Operator and Cloud Agent to Qdrant's built-in Helm controller, and keeps the resources Qdrant manages out of its syncs | Keeps the Operator and Cloud Agent on the versions it ships |
| Qdrant versions | Starts each version update | Runs a rolling restart that keeps replicated multi-node clusters serving traffic |
| Scaling | Adds nodes and disk | Scales clusters onto them and rebalances shards |
| Backups | Sets up volume snapshots, schedules the backups, and plans recovery from losing the cluster or its region | Takes each backup on the schedule you set, and restores in place or into a new cluster ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)) |
| Monitoring | Monitors Kubernetes, alerts on the Operator's and Cloud Agent's metrics, and confirms the account owner before go-live, since Qdrant's alert emails go there | Emails fixed alerts to the account owner |
| Availability | Sets the availability target and meets it | Provides 24x7 support on [Premium](/documentation/cloud-premium/); its uptime SLA covers Managed Cloud |
| Support tickets | Attaches the support bundle, which collects the environment's metadata and leaves user data and API keys in the cluster ([Troubleshooting](/documentation/hybrid-cloud/troubleshooting/)) | Asks for the bundle on every Hybrid Cloud ticket |

Name an owner on your team for every row before the first cluster goes live. If a row stays open, that job fits Managed Cloud, where Qdrant runs it for you.

## Clear the Security Review with Answers in Writing

The data table, the network requirements, the control plane's location, and the scope of the Cloud Agent and Operator cover Qdrant's side of the review. This table answers the next questions, about the controls your team sets:

| Question | Answer on Hybrid Cloud |
|---|---|
| Who can reach the database? | A new cluster listens only on a ClusterIP Service inside your Kubernetes network. Your team adds an API key as a Kubernetes secret and exposes the cluster through its own ingress or load balancer. Qdrant's default network policy keeps node-to-node traffic on port 6335 between the cluster's own nodes ([Secure and Expose Hybrid Cloud](/documentation/tutorials-operations/secure-and-expose-hybrid-cloud/)). |
| How is data encrypted? | In transit, TLS terminates at your ingress or load balancer, or on the database itself with a Kubernetes TLS secret ([Create a Cluster](/documentation/hybrid-cloud/hybrid-cloud-cluster-creation/)). At rest, the volumes and snapshots sit on your storage, so your storage class and your cloud's key management encrypt them. |
| Who called which API? | Turn on audit logging per cluster, on Qdrant 1.17 or later, to record each authenticated API operation as a JSON entry ([Security](/documentation/security/)). |
| Can we verify the images? | Qdrant signs its images and Helm charts with Cosign, attaches an SBOM to each image, and scans the images with Trivy. Verify the signatures before you mirror the images, or against your mirror ([Cloud Security](/documentation/cloud-security/)). |
| Which certifications apply? | Qdrant is SOC 2 Type 2 and HIPAA certified for its own systems and processes, with the reports in the [Trust Center](https://qdrant.to/trust-center). Customers subject to GDPR can sign the [DPA](https://cloud.qdrant.io/dpa). |

<!-- CLOUD TEAM CHECK (cluster lifecycle team): the encryption-at-rest answer in the "How is data encrypted?" row is inferred from Shared Responsibility; the docs describe encryption at rest for Managed Cloud only. Confirm that on Hybrid Cloud the customer's storage class and key management encrypt the volumes and snapshots, and that Qdrant adds no encryption layer of its own. -->

Once every row in your team's column of the jobs table has a name, send it to your security team with these answers and your audit logging plan, and the review can sign off in writing on everything Qdrant does in your cluster.

## Prepare Your Cluster for a Stateful Database

After sign-off, go through this checklist with your platform team. Qdrant stores each node's data on its own volume, so the checklist covers what a stateful database asks of your cluster, in the order you meet it: before the install, while it runs, and at teardown.

Before the install:

- **Environments:** run one Hybrid Cloud environment per Kubernetes cluster, so dev, staging, and prod each get a cluster of their own.
- **Storage:** use a CSI driver with block storage, volume expansion, and snapshots, and create a VolumeSnapshotClass before the first cluster ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Choose each cluster's storage and snapshot classes deliberately. Set IOPS and throughput where your storage supports it.
- **Network:** open outbound HTTPS to the hosts in Network Requirements, through your proxy if you use one. Mirror Qdrant's images and charts for nodes that pull from internal registries. If you change the default network policies, keep the traffic between a cluster's database pods open ([Configure Network Policies](/documentation/hybrid-cloud/networking-logging-monitoring/#configure-network-policies)).
- **Scheduling:** set node selectors and tolerations in the environment for the Operator, Cloud Agent, and monitoring, and in each cluster's scheduling options for its database pods.
- **Headroom:** Hybrid Cloud reserves part of each database pod's CPU and memory for system components ([Resource Reservation](/documentation/hybrid-cloud/configure-scale-upgrade/#resource-reservation)). Plan capacity from the rest. Pick a shard count that's a multiple of your node count to give every node an even share ([Shard Count](/documentation/capacity-planning/#shard-count)).

While it runs, and at teardown:

- **Monitoring:** scrape the Operator, the Cloud Agent, the cluster exporter for every database pod, and kube-state-metrics for the namespace's pods and volumes, on the endpoints listed in [Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/#monitoring).
- **Node maintenance:** drain nodes one at a time and let replicas recover before you drain the next, whether Karpenter, EKS Auto Mode, or a node pool upgrade drives it. The Operator sets a PodDisruptionBudget for each cluster that lets one pod go down at a time. You can change it per cluster ([Operator Configuration](/documentation/hybrid-cloud/operator-configuration/)). A cluster with a single replica goes offline while its node drains, so replicate the collections that need to keep serving traffic.

<!-- CLOUD TEAM CHECK (cluster lifecycle team): security and procurement reviews ask how a cluster survives losing an availability zone. Confirm whether Hybrid Cloud offers the Multi-AZ option or expects the customer to spread nodes with topology spread constraints, then add one line here. -->
- **Teardown:** delete the clusters first, then the environment, then run [the cleanup script](/documentation/hybrid-cloud/hybrid-cloud-setup/#deleting-a-hybrid-cloud-environment).

A cluster that passes this checklist has the disks, headroom, and network a stateful database needs, and the metrics your on-call team acts on. Size the first Qdrant cluster with [Capacity Planning](/documentation/capacity-planning/), then create it with the [Hybrid Cloud setup](/documentation/hybrid-cloud/hybrid-cloud-setup/).
