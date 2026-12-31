---
title: "Vector Search on Kubernetes with Hybrid Cloud"
short_description: "Choose between Managed Cloud, Hybrid Cloud, Private Cloud, and self-hosting, then check team capacity, clear the security review, and prepare your Kubernetes cluster for Hybrid Cloud."
description: "A guide to running Qdrant on your own Kubernetes: choosing between Managed Cloud, Hybrid Cloud, Private Cloud, and self-hosting, the responsibilities your platform and security teams take on, the answers your security review needs, and how to prepare the cluster."
social_preview_image: /blog/vector-search-in-your-kubernetes/preview/social_preview.jpg
preview_dir: /blog/vector-search-in-your-kubernetes/preview
author: Meina Ghafouri
date: 2026-11-30T00:00:00.000Z
draft: false
keywords:
  - hybrid cloud
  - kubernetes
  - private cloud
  - self-hosted
  - security review
  - platform engineering
weight: 30
---

# Vector Search on Kubernetes with Hybrid Cloud

Qdrant Hybrid Cloud runs Qdrant clusters on your own Kubernetes. You manage the clusters from the Qdrant Cloud Console while your vectors stay in your infrastructure, and your team runs Kubernetes underneath. Two Qdrant components make this work, and are useful to remember for the rest of the guide:

- **Operator:** runs inside your Kubernetes cluster and applies each change you make to a Qdrant cluster, then keeps reconciling the cluster to its definition.
- **Cloud Agent:** connects your Kubernetes cluster to Qdrant Cloud. It reports status, polls Qdrant Cloud for management instructions on a timer, and creates, updates, and deletes your Qdrant clusters through the Operator.

A third component, the Prometheus Agent, collects metrics from the databases and from Qdrant's components and forwards them to Qdrant Cloud for monitoring and alerting.

This guide takes you through choosing your deployment mode (and why you should or should not choose Hybrid), the capacity your teams need, the answers your security review asks for, and the preparation of your cluster.

## Choose a Deployment for Your Data Requirement

The request "it has to run in our own cloud" can mean different things, depending on the constraints that bind a team. This table compares the four options side by side, so you can read across a row to see which detail changes your choice:

| | Managed Cloud | Hybrid Cloud | Private Cloud | Self-hosted Qdrant |
|---|---|---|---|---|
| **Choose it when** | Your data may stay in a region Qdrant Cloud offers | Your data must stay in your own cloud account, and you still want the Qdrant Cloud Console | The cluster must stay fully isolated, air-gapped if you need it, with full control over scheduling | You want to run the open source database yourself, without the Operator |
| **Where the data lives** | Qdrant-operated cloud, in the region you pick | Your Kubernetes and storage | Your Kubernetes and storage | Your infrastructure |
| **Who runs Kubernetes** | Qdrant | Your team | Your team | Your team, which also does the work the Operator does |
| **Connection to Qdrant Cloud** | Qdrant Cloud runs the clusters | Outbound HTTPS to a control plane that Qdrant runs, which receives telemetry and metadata about your clusters | None at runtime, apart from pulling images unless you mirror them | None |
| **How you manage clusters** | Console, Cloud API, `qcloud`, and Terraform | Console, Cloud API, `qcloud`, and Terraform | Kubernetes resources, with no Console, CLI, or Cloud API | Your own tooling |
| **Component updates** | Qdrant | Qdrant, automatically, with no way to defer or roll back | You, with Helm | You |
| **Limits to know** | Only the regions Qdrant Cloud offers | Qdrant's uptime SLA does not cover it, because the clusters run on your infrastructure | You build the monitoring, alerting, and update process around the Operator ([Hybrid and Private Cloud](/documentation/hybrid-private-cloud/)) | The [Helm chart](/documentation/installation/#kubernetes) has no zero-downtime upgrades, automatic rebalancing, integrated monitoring, or backup and disaster recovery, and gets community support only |


On any Kubernetes deployment, your team runs Kubernetes, from patching the nodes to recovering the cluster and its storage after a disaster ([Shared Responsibility](/documentation/shared-responsibility/), [Where It Runs](/course/beginners/module-4/where-it-runs/)). Pick the deployment mode that matches your security team's requirement, then check that the team in its _Who runs Kubernetes_ row is one you already have. The rest of this guide assumes that you have chosen Hybrid Cloud, and the capacity and security sections show what that choice asks of your teams.

## Assign an Owner to Every Operations Job

Every database job Qdrant runs on Hybrid Cloud depends on something your team keeps running ([Configure, Scale and Upgrade](/documentation/hybrid-cloud/configure-scale-upgrade/)). This table names both sides of each job, and the *Your Team* column is the capacity your platform team needs to have in place:

| Job | Your Team | Qdrant |
|---|---|---|
| Kubernetes | Runs the cluster and patches the nodes and Kubernetes | Runs the databases inside your Kubernetes cluster |
| Operator and Cloud Agent | Gives its change board's standing approval to these updates, because they apply automatically and cannot be deferred or rolled back | Tests each update, applies it on its own schedule, and keeps the components up to date |
| Infrastructure as code | Manages Qdrant clusters through Terraform or the Cloud API. Argo CD and Flux are not supported on Hybrid Cloud yet, so keep them from syncing the Operator, the Cloud Agent, and the resources Qdrant manages | Supports Terraform and the Cloud API, and keeps the Operator and Cloud Agent on the versions it ships with its built-in Helm controller |
| Qdrant versions | Starts each version update | Runs a rolling restart that keeps replicated multi-node clusters serving traffic |
| Scaling | Adds nodes and disk | Scales clusters onto them and rebalances shards |
| Backups | Sets up volume snapshots, schedules the backups, and plans recovery from losing the cluster or its region | Takes each backup on the schedule you set, and restores in place or into a new cluster ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)) |
| Monitoring | Monitors Kubernetes, alerts on the Operator's and Cloud Agent's metrics, and confirms the account owner before go-live, since Qdrant's alert emails go there | Emails its predefined alerts to the account owner |
| Availability | Sets the availability target and meets it, because Qdrant's uptime SLA does not cover clusters on your infrastructure | Provides support according to your plan, with 24/7 response commitments for Severity 1 and 2 issues on [Premium](/documentation/cloud-premium/#support), and offers the [uptime SLA](/documentation/cloud-premium/#uptime-sla) on Managed Cloud only |
| Support tickets | Attaches the support bundle, which collects the environment's metadata and leaves user data and API keys in the cluster ([Troubleshooting](/documentation/hybrid-cloud/troubleshooting/)) | Asks for the bundle on every Hybrid Cloud ticket |

Your security team takes on a smaller but recurring part: it signs off on the review in the next section, reads the audit logs your platform team turns on, and verifies the signatures of the images your team mirrors.

Name an owner on your team for every row before the first cluster goes live, and if a row stays open, treat that as a sign that the job fits Managed Cloud, where Qdrant runs it for you.

## Clear the Security Review with Answers in Writing

With the owners named, the next step is the written answers a security review asks for. The first subsection covers Qdrant's side of the review, meaning the data it receives, the connections your cluster opens to it, and the changes it makes in your cluster, while the second covers the controls your team sets.

### Track the Data Qdrant Receives and the Changes It Makes

Onboarding a Hybrid Cloud environment installs the Operator, Cloud Agent, and Prometheus Agent in a namespace you choose. From then on, your cluster opens every connection Hybrid Cloud needs, all outbound HTTPS: to the Qdrant Cloud hosts listed in [Network Requirements](/documentation/hybrid-cloud/#network-requirements), and to Qdrant's image registry or your own mirror of that registry. On AWS, you can also set up a private link between your environment and Qdrant's management plane for the Cloud Agent's communication. This table splits the data that stays in your cluster from the data Qdrant Cloud receives ([Hybrid Cloud](/documentation/hybrid-cloud/)):

| In Your Cluster | To Qdrant Cloud |
|---|---|
| Vectors and payloads, on your storage | Health, resource use, and metrics of the databases and Qdrant's components |
| Backups, as volume snapshots in your cloud account | Cluster details: node count and capacity, storage and snapshot classes, Kubernetes distribution and version |
| API keys, as Kubernetes secrets | Database details: collection names and configuration, and counts of vectors, queries, and indexing operations |
| Database logs | Kubernetes operations and scheduling events for the databases and Qdrant's components |

The Cloud Agent installs and upgrades Qdrant's components through an embedded Helm controller that runs with the agent's own service account, so its permissions fall into three groups:

- **Read cluster-wide:** nodes, namespaces, pods, services, endpoints, events, and storage and snapshot classes.
- **Write cluster-wide:** CRDs, ClusterRoles, ClusterRoleBindings, RoleBindings, admission webhook configurations, ingress classes, the Qdrant custom resources, network policies, ingresses, persistent volume claims, and volume snapshots, because the components it installs require them, as well as patching persistent volumes and creating volume attribute classes.
- **Write in the Qdrant namespace only:** secrets, ConfigMaps, ServiceAccounts, pods, services, and workloads such as Deployments and StatefulSets.

Its controller cache is scoped to the Qdrant namespace, so the agent watches only that namespace, but its permissions are not limited to it. Cluster-wide permissions like these are an ordinary pattern for agent-based tools that install and manage components in a cluster.

The Operator keeps its permissions narrower: a Role in the Qdrant namespace covers what it creates for your clusters, such as pods, services, secrets, and volume snapshots, and its cluster-wide access is limited to reading nodes and volume snapshot contents, reading and patching persistent volumes, and reading and creating volume attribute classes ([Shared Responsibility](/documentation/shared-responsibility/)). You can check what your environment holds by running `kubectl get role -n <your-qdrant-namespace>` and `kubectl get rolebindings,clusterrolebindings -A -o wide | grep <your-qdrant-namespace>`, which lists every role bound to the service accounts of your namespace.

Every change the Cloud Agent and Operator make lands in your cluster, so your team can track each one: turn on Kubernetes audit logging and filter by the two components' service accounts.

### Answer the Questions About the Controls Your Team Sets

The data table, the network requirements, the connection to the control plane, and the scope of the Cloud Agent and Operator cover Qdrant's side of the review. This table answers the next questions, about the controls your team sets:

| Question | Answer on Hybrid Cloud |
|---|---|
| Who can reach the database? | A new cluster listens only on a ClusterIP Service inside your Kubernetes network, so it is not reachable from outside, but workloads inside the Kubernetes cluster can connect by default because no API key is configured. Your team adds an API key as a Kubernetes secret and exposes the cluster through its own ingress or load balancer. Qdrant's default network policy lets a cluster's own pods talk to each other on ports 6333, 6334, and 6335, and accepts traffic on the REST (6333) and gRPC (6334) ports from any pod in the Kubernetes cluster ([Secure and Expose Hybrid Cloud](/documentation/tutorials-operations/secure-and-expose-hybrid-cloud/), [Configure Network Policies](/documentation/hybrid-cloud/networking-logging-monitoring/#configure-network-policies)). |
| How is data encrypted? | In transit, TLS terminates at your ingress or load balancer, or on the database itself with a Kubernetes TLS secret ([Create a Cluster](/documentation/hybrid-cloud/hybrid-cloud-cluster-creation/)). At rest, the volumes and snapshots follow the encryption rules of your storage class ([Backup and Restore](/documentation/hybrid-cloud/backup-restore/)). |
| Who called which API? | Turn on audit logging in the cluster's configuration, on Qdrant 1.17 or later, so that each node records access-checked API requests as JSON entries, excluding authenticated telemetry and metrics requests ([Security](/documentation/security/)). |
| Can we verify the images? | Qdrant signs its images and Helm charts with Cosign, attaches an SBOM to each image, and scans the images with Trivy. Verify the signatures before you mirror the images, or against your mirror ([Cloud Security](/documentation/cloud-security/)). |
| Which certifications apply? | Qdrant's own systems and processes are audited for SOC 2 Type 2 and HIPAA compliance, and the reports are available in Qdrant's [Trust Center](https://trust.qdrant.com). Any personal data Qdrant processes on behalf of customers is covered by Qdrant's [DPA](https://cloud.qdrant.io/dpa) |

Bring the following to your security team, and the review can sign off in writing on everything Qdrant does in your cluster:

- the responsibilities table with a named owner in every row;
- the data table and the network requirements, so the review sees what Qdrant receives and which connections your cluster opens;
- the access and encryption controls your platform team plans to use, meaning the API key, the ingress or load balancer with its TLS setup, and the encryption rules of the storage class that holds your volumes and snapshots;
- your audit logging plan, covering Kubernetes audit logs for the two components' service accounts and Qdrant audit logs for API calls;
- any questions that these answers leave open, so that the review records them instead of discovering them later.

## Prepare Your Cluster for a Stateful Database

Once the security review is cleared and your teams have taken on their responsibilities, prepare the Kubernetes cluster that will host the environment. Qdrant stores each node's data on its own volume, so the preparation covers what a stateful database asks of your cluster.

### Know What Onboarding Installs and Who Changes What

You onboard a Kubernetes cluster with cluster-admin access ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)), and the install puts the Operator, Cloud Agent, and Prometheus Agent in the namespace you choose. Two rules for working with them keep your changes from being reverted:

- The Cloud Agent's built-in Helm controller keeps the Operator and Cloud Agent on the versions Qdrant ships, so leave their Helm releases alone.
- Change a Qdrant cluster in the Qdrant Cloud Console or with `qcloud`, because the Operator reverts most edits made directly with `kubectl`.

When a poll from the Cloud Agent fails, your clusters keep serving traffic. Configuration changes, telemetry, and status updates wait for the next successful poll, and so does a change to the secret that holds a cluster's API key. To catch a run of failed polls, alert on the Cloud Agent's metrics when its failed calls to Qdrant Cloud keep rising or its successful calls stop ([Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/)).

### Go Through the Checklist with Your Platform Team

The checklist follows the order you meet things in: before the install, while it runs, and at teardown.

Before the install:

- **Environments:** each Kubernetes cluster holds one Hybrid Cloud environment, so separate dev, staging, and prod environments need separate clusters.
- **Storage:** use a CSI driver with block storage, volume expansion, and snapshots, and create a VolumeSnapshotClass before the first cluster ([Setup](/documentation/hybrid-cloud/hybrid-cloud-setup/)). Choose each cluster's storage and snapshot classes deliberately, and set IOPS and throughput wherever your storage class exposes those settings.
- **Network:** open outbound HTTPS to the hosts in Network Requirements, through your proxy if you use one, and mirror Qdrant's images and charts if your nodes pull from internal registries. If you change the default network policies, keep the traffic between a cluster's database pods open ([Configure Network Policies](/documentation/hybrid-cloud/networking-logging-monitoring/#configure-network-policies)).
- **Scheduling:** set node selectors and tolerations in the environment for the Operator, Cloud Agent, and monitoring, and in each cluster's scheduling options for its database pods.
- **Headroom:** Hybrid Cloud reserves part of each database pod's CPU and memory for system components ([Resource Reservation](/documentation/hybrid-cloud/configure-scale-upgrade/#resource-reservation)). Plan capacity from the remainder, and pick a shard count that's a multiple of your node count so that every node gets an even share ([Shard Count](/documentation/capacity-planning/#shard-count)).

While it runs, and at teardown:

- **Monitoring:** scrape the Operator, the Cloud Agent, the cluster exporter, which carries the metrics of every database pod so that you do not scrape the pods separately, and kube-state-metrics for the namespace's pods and volumes, on the endpoints listed in [Networking, Logging and Monitoring](/documentation/hybrid-cloud/networking-logging-monitoring/#monitoring).
- **Node maintenance:** drain nodes one at a time and let replicas recover before you drain the next, whether Karpenter, EKS Auto Mode, or a node pool upgrade drives the drain. The Operator sets a PodDisruptionBudget for each cluster that lets one pod go down at a time, which you can change as the environment default ([Operator Configuration](/documentation/hybrid-cloud/operator-configuration/)), and a cluster with a single replica goes offline while its node drains, so replicate the collections that need to keep serving traffic.
- **Teardown:** delete the clusters first, then the environment, then run [the cleanup script](/documentation/hybrid-cloud/hybrid-cloud-setup/#deleting-a-hybrid-cloud-environment).

A cluster that passes this checklist has the disks, headroom, and network a stateful database needs, and the metrics your on-call team acts on.

## Where to Go Next

Once the cluster is prepared, size and create your first Qdrant cluster with [Capacity Planning](/documentation/capacity-planning/) and the [Hybrid Cloud setup](/documentation/hybrid-cloud/hybrid-cloud-setup/), and then use these tutorials for the work that follows:

- [Securing and Exposing a Hybrid Cloud Cluster](/documentation/tutorials-operations/secure-and-expose-hybrid-cloud/) sets up the API key, TLS, and ingress that the security answers refer to.
- [Scaling and Monitoring Hybrid Cloud](/documentation/tutorials-operations/scaling-and-monitoring-pods/) shows how resource changes behave on a running cluster.
- [Blue-Green Cluster Deployment](/documentation/tutorials-operations/blue-green-deployment/) tests a version upgrade on a new cluster before you switch traffic to the new cluster.
