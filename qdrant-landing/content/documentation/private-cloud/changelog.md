---
title: Changelog
short_description: "Release notes for Qdrant Private Cloud, including supported Qdrant versions, new features, and stability improvements."
description: "Track Qdrant Private Cloud releases, supported Qdrant versions, new features, performance improvements, and stability fixes across versions."
weight: 35
---

# Changelog

## 1.18.0 (2026-12-21)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.44.0 |
| operator                | 2.46.0  |
| qdrant-cluster-manager  | v0.3.28 |
| qdrant-cluster-exporter | 1.10.1  |

Latest validated Qdrant version: 1.20.4

* Added `operator.settings.features.clusterManagement.qdrant.snapshotUrlRecovery.allowlist`, to restrict the remote URLs that snapshots can be recovered from. It applies to clusters on Qdrant v1.21.0 or later, and changing it does not restart older clusters. When it is not set, nothing is restricted. An empty list allows no remote URL
* The operator now recreates pods that run with mixed image digests instead of reporting the cluster as healthy
* Fixed resharding losing point deletes during shard migration
* The cluster manager aborts shard transfers left behind by a removed peer
* The cluster manager no longer waits on indexing of replicas that have optimizers disabled
* Resharding now requests and waits for shard cleanups before it starts
* Updated qdrant-kubernetes-api to v1.44.0, operator to 2.46.0, qdrant-cluster-manager to v0.3.28 and qdrant-cluster-exporter to 1.10.1

## 1.17.0 (2026-11-23)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.42.0 |
| operator                | 2.39.0  |
| qdrant-cluster-manager  | v0.3.26 |
| qdrant-cluster-exporter | 1.8.3   |

Latest validated Qdrant version: 1.20.0

* Qdrant snapshots can be stored in Amazon S3 or an S3-compatible store instead of on snapshot volumes. See [Storing Snapshots in Object Storage](/documentation/private-cloud/qdrant-cluster-management/#storing-snapshots-in-object-storage)
* Setting, changing, or removing `spec.config.storage.snapshots` restarts no pod. Each node switches when its pod is next recreated
* With `operator.settings.features.clusterManagement.snapshotMigration.enable`, the operator copies existing snapshots to the bucket, and copies them back when a cluster stops using object storage. When a node is replaced, the operator uploads its old snapshot volume before it deletes it
* Fixed the cluster manager keeping extra replicas when several nodes are scaled down at once
* Updated operator to 2.39.0 and qdrant-cluster-manager to v0.3.26

## 1.16.0 (2026-11-09)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.42.0 |
| operator                | 2.38.0  |
| qdrant-cluster-manager  | v0.3.25 |
| qdrant-cluster-exporter | 1.8.3   |

Latest validated Qdrant version: 1.20.0

* Added `spec.config.storage.snapshots` to `QdrantCluster`, to store Qdrant snapshots in S3. Use 1.17.0 or later to configure it
* Updated qdrant-kubernetes-api to v1.42.0 and operator to 2.38.0

## 1.15.0 (2026-11-05)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.41.0 |
| operator                | 2.37.2  |
| qdrant-cluster-manager  | v0.3.25 |
| qdrant-cluster-exporter | 1.8.3   |

Latest validated Qdrant version: 1.20.0

* Fixed global quotas being re-enabled after a user disabled or changed them through the Qdrant quotas API. For Qdrant v1.20.0 and later, the operator now renders its default 90% quotas into `storage.quotas` in the Qdrant configuration instead of calling the quotas API. Quotas set through the API take precedence, so a user's change stays. Running pods are not restarted. They pick up the defaults when they are next recreated
* The operator no longer writes `status.globalQuotas` on `QdrantCluster`
* Updated operator to 2.37.2

## 1.14.0 (2026-11-03)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.41.0 |
| operator                | 2.37.1  |
| qdrant-cluster-manager  | v0.3.25 |
| qdrant-cluster-exporter | 1.8.3   |

Latest validated Qdrant version: 1.20.0

* Resolved operator issue where pods in phase Failed were not deleted automatically.

## 1.13.0 (2026-10-23)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.41.0 |
| operator                | 2.37.0  |
| qdrant-cluster-manager  | v0.3.25 |
| qdrant-cluster-exporter | 1.8.3   |

Latest validated Qdrant version: 1.20.0

* Support for Qdrant 1.20
* Clusters running Qdrant v1.20.0 or later get `storage.performance.io_uring: auto` in their Qdrant configuration unless `spec.config.storage.performance.io_uring` is set on the `QdrantCluster`. Qdrant checks whether io_uring is usable on the node. Set it to `disabled` to turn it off. This is rendered into the configuration only, so running clusters are not restarted for it
* Support for [scaling down disk space](/documentation/private-cloud/qdrant-cluster-management/#scaling-down-disk-space) by reducing `spec.resources.storage` on `QdrantCluster`. The Operator replaces the nodes one at a time with a smaller volume. Disabled by default, enable it with `diskScaleDown.enable: true` in the operator settings (requires the cluster manager, enabled by default, and Qdrant v1.19.2 or later)
* Support for configuring the [audit log output](/documentation/private-cloud/qdrant-cluster-management/#audit-logging) via `spec.config.audit.output` on `QdrantCluster`: `file`, `stdout`, `stderr`, `file_and_stdout`, or `file_and_stderr` (requires Qdrant v1.20.0 or later)

## 1.12.0 (2026-10-21)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.39.0 |
| operator                | 2.36.1  |
| qdrant-cluster-manager  | v0.3.25 |
| qdrant-cluster-exporter | 1.8.3   |

Latest validated Qdrant version: 1.19.2

* Updated qdrant-cluster-manager to v0.3.25 and qdrant-cluster-exporter to 1.8.3.

## 1.11.0 (2026-10-16)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.39.0 |
| operator                | 2.36.1  |
| qdrant-cluster-manager  | v0.3.23 |
| qdrant-cluster-exporter | 1.8.2   |

Latest validated Qdrant version: 1.19.2

* Updated operator.

## 1.10.0 (2026-10-06)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.38.0 |
| operator                | 2.35.1  |
| qdrant-cluster-manager  | v0.3.23 |
| qdrant-cluster-exporter | 1.8.2   |

Latest validated Qdrant version: 1.19.1

* Added global quota enforcement. For Qdrant 1.20.0 and newer, the operator sets a flat 90% quota through the Qdrant quotas API and keeps quota fields it does not manage.
* Added a configurable Kubernetes cluster domain, so clusters that do not use `cluster.local` work.
* Data PVCs are now kept for a configurable TTL after a `QdrantCluster` is deleted. Snapshot volumes are removed right away.
* Fixed status version parsing for GPU and custom registry images.
* The operator no longer logs Kubernetes patch conflicts, which greatly reduces log noise.
* Improved qdrant-cluster-manager performance.
* Updated operator to 2.35.1, qdrant-cluster-manager to v0.3.23, qdrant-cluster-exporter to 1.8.2, and qdrant-kubernetes-api to v1.38.0.

## 1.9.15 (2026-09-04)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.37.7 |
| operator                | 2.34.9  |
| qdrant-cluster-manager  | v0.3.22 |
| qdrant-cluster-exporter | 1.8.0   |

Latest validated Qdrant version: 1.19.0

* Fixed an edge case where a `chown` init container in `ImagePullBackOff` could block a Qdrant upgrade.
* Updated operator to 2.34.9 and qdrant-kubernetes-api to v1.37.7.

## 1.9.14 (2026-08-21)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.37.4 |
| operator                | 2.34.5  |
| qdrant-cluster-manager  | v0.3.22 |
| qdrant-cluster-exporter | 1.8.0   |

Latest validated Qdrant version: 1.19.0

* Improved qdrant-cluster-manager performance for clusters with many nodes.
* Added support for `rebalanceStrategy: disabled`.
* Updated operator to 2.34.5 and qdrant-kubernetes-api to v1.37.4, including operator dependency updates.

## 1.9.13 (2026-07-30)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.37.3 |
| operator                | 2.34.2  |
| qdrant-cluster-manager  | v0.3.19 |
| qdrant-cluster-exporter | 1.8.0   |

Latest validated Qdrant version: 1.18.3

* Updated operator to 2.34.2 and qdrant-kubernetes-api to v1.37.3.

## 1.9.12 (2026-07-17)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.37.1 |
| operator                | 2.34.0  |
| qdrant-cluster-manager  | v0.3.19 |
| qdrant-cluster-exporter | 1.8.0   |

Latest validated Qdrant version: 1.18.2

* Updated operator to 2.34.0.
* Tightened operator RBAC to least privilege: namespace-scoped resources now use Roles in watched namespaces, leader-election Lease access is limited to the release namespace, and VolumeAttributesClass access is create-only.
* Traefik ingress and routing write permissions are now feature-gated, and unused ServiceAccount, Role, RoleBinding, and OpenShift SCC management permissions were removed.
* Helm now rejects conflicting or unscoped limited-RBAC watch settings.

## 1.9.11 (2026-07-08)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.37.1 |
| operator                | 2.33.0  |
| qdrant-cluster-manager  | v0.3.19 |
| qdrant-cluster-exporter | 1.8.0   |

Latest validated Qdrant version: 1.18.2

* Updated operator to 2.33.0 and qdrant-kubernetes-api 1.37.1.

## 1.9.10 (2026-06-25)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.37.0 |
| operator                | 2.31.0  |
| qdrant-cluster-manager  | v0.3.19 |
| qdrant-cluster-exporter | 1.8.0   |

Latest validated Qdrant version: 1.18.2

* Updated operator and qdrant-kubernetes-api.
* Added support for configurable load balancer service `LoadBalancerSourceRanges`.

## 1.9.9 (2026-06-24)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.36.0 |
| operator                | 2.30.0  |
| qdrant-cluster-manager  | v0.3.19 |
| qdrant-cluster-exporter | 1.8.0   |

Latest validated Qdrant version: 1.18.2

* Updated operator and qdrant-kubernetes-api.

## 1.9.8 (2026-06-22)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.34.0 |
| operator                | 2.28.4  |
| qdrant-cluster-manager  | v0.3.19 |
| qdrant-cluster-exporter | 1.18.0  |

Latest validated Qdrant version: 1.18.2

* Improvements for qdrant-cluster-manager.

## 1.9.7 (2026-05-28)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.34.0 |
| operator                | 2.28.4  |
| qdrant-cluster-manager  | v0.3.18 |
| qdrant-cluster-exporter | 1.18.0  |

Latest validated Qdrant version: 1.18.1

* Support for Qdrant 1.18
* Support for configuring Qdrant [audit logging](/documentation/private-cloud/qdrant-cluster-management/#audit-logging) via `spec.config.audit` on `QdrantCluster` (requires Qdrant v1.17.0 or later)

## 1.9.6 (2026-02-19)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.23.0 |
| operator                | 2.15.0  |
| qdrant-cluster-manager  | v0.3.17 |
| qdrant-cluster-exporter | 1.7.6   |

Latest validated Qdrant version: 1.17.0

* Support for Qdrant 1.17

## 1.9.5 (2026-02-18)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.23.0 |
| operator                | 2.14.0  |
| qdrant-cluster-manager  | v0.3.17 |
| qdrant-cluster-exporter | 1.7.6   |

Latest validated Qdrant version: 1.16.3

* Performance and stability improvements
* Extended status information in QdrantCluster status
* Support for VolumeAttributeClasses for storage volumes
* Qdrant Pod zone added to QdrantCluster status
* Metrics are additionally exposed on a separate port to allow more granular access control through NetworkPolicies

## 1.9.4 (2026-01-15)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.22.1 |
| operator                | 2.9.1   |
| qdrant-cluster-manager  | v0.3.15 |
| qdrant-cluster-exporter | 1.7.6   |

Latest validated Qdrant version: 1.16.3

* Configurable labels support for cluster-manager
* Limit RBAC for cluster-exporter to release namespace

## 1.9.3 (2025-12-22)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.22.1 |
| operator                | 2.9.1   |
| qdrant-cluster-manager  | v0.3.13 |
| qdrant-cluster-exporter | 1.7.6   |

Latest validated Qdrant version: 1.16.3

* Performance and stability improvements
* Qdrant 1.16 improvements
* Configurable volumeAttributesClassName for storage volumes

## 1.9.2 (2025-11-18)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.20.0 |
| operator                | 2.8.3   |
| qdrant-cluster-manager  | v0.3.9  |
| qdrant-cluster-exporter | 1.7.2   |

* Qdrant 1.16 improvements

## 1.9.1 (2025-11-14)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.20.0 |
| operator                | 2.8.1   |
| qdrant-cluster-manager  | v0.3.9  |
| qdrant-cluster-exporter | 1.7.2   |

* Automated storage class migration
* Support for max_payload_index_count in strict mode
* Experimental support for read replica clusters
* Enable restoring snapshots into another cluster
* Performance and stability improvements

## 1.8.0 (2025-08-08)

| Component               | Version |
|-------------------------|---------|
| qdrant-kubernetes-api   | v1.17.2 |
| operator                | 2.6.8   |
| qdrant-cluster-manager  | v0.3.7  |
| qdrant-cluster-exporter | 1.7.1   |

* Add qdrant-cluster-exporter to provide OpenTelemetry/Prometheus metrics for Qdrant clusters

## 1.7.3 (2025-08-04)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.17.2 |
| operator               | 2.6.8   |
| qdrant-cluster-manager | v0.3.7  |

* Configurable max_request_size_mb

## 1.7.2 (2025-06-27)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.17.0 |
| operator               | 2.6.4   |
| qdrant-cluster-manager | v0.3.7  |

* Performance and stability improvements
* Configurable maxCollection

## 1.7.1 (2025-06-03)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.16.6 |
| operator               | 2.6.0   |
| qdrant-cluster-manager | v0.3.6  |

* Performance and stability improvements

## 1.7.0 (2025-05-14)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.16.3 |
| operator               | 2.4.2   |
| qdrant-cluster-manager | v0.3.5  |

* Add optional automatic shard balancing
* Set strict mode by default for new clusters to only allow queries with payload filters on fields that are indexed


## 1.6.4 (2025-04-17)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.15.5 |
| operator               | 2.3.4   |
| qdrant-cluster-manager | v0.3.4  |

* Fix bug in operator Helm chart that caused role binding generation to fail when using `watch.namespaces`

## 1.6.3 (2025-03-28)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.15.0 |
| operator               | 2.3.3   |
| qdrant-cluster-manager | v0.3.4  |

* Performance and stability improvements for collection re-sharding

## 1.6.2 (2025-03-21)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.15.0 |
| operator               | 2.3.2   |
| qdrant-cluster-manager | v0.3.3  |

* Allow disabling NetworkPolicy management in Qdrant Cluster operator

## 1.6.1 (2025-03-14)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.14.2 |
| operator               | 2.3.2   |
| qdrant-cluster-manager | v0.3.3  |

* Add support for GPU instances
* Experimental support for automatic shard balancing

## 1.5.1 (2025-03-04)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.12.0 |
| operator               | 2.1.26  |
| qdrant-cluster-manager | v0.3.2  |

* Fix scaling down clusters that have TLS with self-signed certificates configured
* Various performance improvements and stability fixes

## 1.5.0 (2025-02-21)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.12.0 |
| operator               | 2.1.26  |
| qdrant-cluster-manager | v0.3.0  |

* Added support for P2P TLS configuration
* Faster node removal on scale down
* Various performance improvements and stability fixes

## 1.4.0 (2025-01-23)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.8.0  |
| operator               | 2.1.26  |
| qdrant-cluster-manager | v0.3.0  |

* Support deleting peers on horizontal scale down, even if they are already offline
* Support removing partially deleted peers

## 1.3.0 (2025-01-17)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.8.0  |
| operator               | 2.1.21  |
| qdrant-cluster-manager | v0.2.10 |

* Support for re-sharding with Qdrant >= 1.13.0

## 1.2.0 (2025-01-16)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.8.0  |
| operator               | 2.1.20  |
| qdrant-cluster-manager | v0.2.9  |

* Performance and stability improvements

## 1.1.0 (2024-12-03)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.6.4  |
| operator               | 2.1.10  |
| qdrant-cluster-manager | v0.2.6  |

* Activate cluster-manager for automatic shard replication

## 1.0.0 (2024-11-11)

| Component              | Version |
|------------------------|---------|
| qdrant-kubernetes-api  | v1.2.7  |
| operator               | 0.1.3   |
| qdrant-cluster-manager | v0.2.4  |

* Initial release
