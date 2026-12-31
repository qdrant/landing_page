---
title: Managing a Cluster
short_description: "Manage Qdrant Private Cloud clusters declaratively with Kubernetes resources to configure, scale, and upgrade them."
description: "Manage Qdrant Private Cloud clusters declaratively in Kubernetes to configure scheduling, scale resources, and upgrade Qdrant versions."
weight: 10
---

# Managing a Qdrant Cluster

The most minimal QdrantCluster configuration is:

```yaml
apiVersion: qdrant.io/v1
kind: QdrantCluster
metadata:
  name: qdrant-a7d8d973-0cc5-42de-8d7b-c29d14d24840
  labels:
    cluster-id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
    customer-id: "acme-industries"
spec:
  id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
  version: "v1.20.0"
  size: 1
  resources:
    cpu: 100m
    memory: "1Gi"
    storage: "2Gi"
```

The `id` should be unique across all Qdrant clusters in the same namespace, the `name` must follow the above pattern and the `cluster-id` and `customer-id` labels are mandatory.

You change a cluster by editing its `QdrantCluster` resource, for example with `kubectl apply` or `kubectl edit`. The Operator applies the change. There is no Console, CLI, or Cloud API for Private Cloud.

## Configuring a Cluster

The `QdrantCluster` spec has many settings. These are the common ones and where to find them:

| Setting | Find it in |
|---|---|
| Node selectors, tolerations, and topology spread constraints | [Scheduling Pods to Nodes](#scheduling-pods-to-nodes) |
| CPU, memory, and disk | [Scaling a Cluster](#scaling-a-cluster) |
| Qdrant version | [Upgrading the Qdrant version](#upgrading-the-qdrant-version) |
| Service type, annotations, ingress, and source ranges | [Exposing a Cluster](/documentation/private-cloud/security-exposure/#exposing-a-cluster) |
| Network policies | [Network Policies](/documentation/private-cloud/security-exposure/#network-policies) |
| API keys | [Authentication and Authorization](/documentation/private-cloud/security-exposure/#authentication-and-authorization) |
| TLS | [Configuring TLS for Database Access](/documentation/private-cloud/security-exposure/#configuring-tls-for-database-access) |
| Audit logging | [Audit Logging](/documentation/private-cloud/logging-monitoring/#audit-logging) |
| GPU indexing | [GPU support](#gpu-support) |
| Snapshot storage | [Storing Snapshots in Object Storage](#storing-snapshots-in-object-storage), [Ephemeral Snapshot Volumes](#ephemeral-snapshot-volumes) |
| Shard rebalancing | [Automatic Shard Rebalancing](#automatic-shard-rebalancing) |

For every other field, see the [Qdrant Private Cloud API Reference](/documentation/private-cloud/api-reference/).

### Scheduling Pods to Nodes

To run the database pods on dedicated nodes, or to spread them across failure domains, set `nodeSelector`, `tolerations`, and `topologySpreadConstraints` on the cluster:

```yaml
spec:
  nodeSelector:
    workload: qdrant
  tolerations:
    - key: workload
      operator: Equal
      value: qdrant
      effect: NoSchedule
  topologySpreadConstraints:
    - maxSkew: 1
      topologyKey: topology.kubernetes.io/zone
      whenUnsatisfiable: DoNotSchedule
      labelSelector:
        matchLabels:
          app: qdrant
```

These fields work as in Kubernetes. See [Assigning Pods to Nodes](https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/). Spreading pods across zones does not by itself replicate your data across them. See [Multi-AZ Deployments](/documentation/scaling/resilience/#multi-az-deployments).

## Scaling a Cluster

To scale a cluster, update the CPU, memory, and storage resources in the `QdrantCluster` spec, or the number of nodes in `size`. The Operator applies the change.

| Change | Restart | Notes |
|---|---|---|
| CPU or memory, up or down | Always | Qdrant reads its memory and CPU count once, at startup, so the Operator restarts the pods. |
| Disk, increase | No, by default | Uses volume expansion. Whether the resize is online depends on your storage provider. If your storage needs a restart to resize, as with some Azure disks, set `volumeExpansionMode` to `Offline` in the [Operator configuration](/documentation/private-cloud/configuration/). The default is `Online`. |
| Disk, decrease | Each node is replaced | Off by default. See [Scaling Down Disk Space](#scaling-down-disk-space). |
| Number of nodes | | The Operator adds or removes pods. See [Automatic Shard Rebalancing](#automatic-shard-rebalancing). |

Increasing disk storage is only possible if your CSI driver and StorageClass allow volume expansion. See [Deployment Platforms](/documentation/hybrid-cloud/platform-deployment-options/) for the storage classes of your platform.

On a multi-node cluster with replicated collections, a restart rolls through the nodes one at a time and the cluster stays available. A single-node cluster, or a collection without replicas, is unavailable while its pod restarts. To restart all pods at once, which is faster but causes downtime, see `restartAllPodsConcurrently` in the [API Reference](/documentation/private-cloud/api-reference/).

### Before You Scale

- **Make sure the nodes have room.** The Operator does not add nodes to your Kubernetes cluster. The node pool needs capacity for the new pod size, and ideally one database pod fits one node.
- **Check the actual usage.** Look at CPU throttling, memory against the pod limit, and disk usage against the volume capacity. See [Logging & Monitoring](/documentation/private-cloud/logging-monitoring/).

### Resource Reservation

Private Cloud has no resource reservation. You set the CPU and memory in the spec, and Kubernetes tries to allocate exactly these resources for each pod. Because nothing is held back for you, leave room for the operating system and the Kubernetes system components when you choose the size of your nodes. See [Capacity Planning](/documentation/capacity-planning/) for sizing guidance.

### Scaling Down Disk Space {products="private-cloud[1.13.0]"}

You can reduce `storage` in the QdrantCluster spec as well as increase it. A volume cannot be shrunk in place, so the Operator replaces the nodes instead. For each node, the Operator creates a new node with the smaller volume, lets the cluster manager move all shards from the old node to the new node, and deletes the old node once the cluster manager confirms it is no longer needed. It repeats this one node at a time until every node has the new disk size.

Disk scale-down works with all supported block storage solutions, but it is disabled by default in Private Cloud. When it is enabled, the Operator also shrinks a volume that someone resized by hand so that it no longer matches `storage` in the spec. Qdrant checked this behavior on Managed Cloud and Hybrid Cloud, but it cannot check it on your clusters. Enable it only if you do not resize volumes manually. To enable it, set `diskScaleDown.enable: true` in the operator settings of your Helm values, see [Configuration](/documentation/private-cloud/configuration/). It also requires the cluster manager, which is enabled by default, Qdrant v1.19.2 or later, and no `additionalVolumeClaimTemplates` on the cluster. If a requirement is missing, the Operator emits a `DiskScaleDownFailed` warning event on the QdrantCluster, keeps the current disks, and continues reconciling everything else.

The process doesn't cause downtime on a multi-node cluster with replicated collections. Keep the following in mind:

- The new disk size must still fit all the data on each node, with room to grow. Check the current disk usage before you scale down.
- Local snapshots on the old node's snapshots volume are not transferred and are deleted with the old node. Copy them off the cluster first if you need them.
- Replacing nodes can take a while, depending on how much data the cluster holds, and moving shards increases the disk I/O load until the process completes.
- Restoring the previous `storage` value before the Operator deletes the old node cancels the replacement.

## Upgrading the Qdrant version

To upgrade the Qdrant version of a database cluster, update the `version` field in the `QdrantCluster` spec. The Operator upgrades the cluster to the new version as a rolling restart. On a multi-node cluster with replicated collections, the upgrade runs with no downtime.

```yaml
spec:
  version: "v1.20.0"
```

Do not skip minor versions when upgrading. For example, if you are running version `v1.11.3`, you can upgrade to `v1.11.5` or `v1.12.6`, but not directly to `v1.13.0`.

Before you upgrade:

- Check the [Private Cloud Changelog](/documentation/private-cloud/changelog/) for the latest Qdrant version that your Private Cloud release is validated with.
- If you [mirror](/documentation/private-cloud/private-cloud-setup/#mirroring-images-and-charts) the images, add the new `qdrant/qdrant` image tag to your registry first, so that the pods can pull it.

Upgrade the cluster first, then update the client SDKs. This prevents your applications from using features that the older cluster version does not support yet. Keep your client SDK within one minor version of your cluster version.

### Upgrading the Operator

Qdrant does not update the Operator for you. You update the Operator, the cluster manager, and the cluster exporter with Helm: upgrade the CRD chart first, then the Private Cloud chart, using the paired versions from the changelog. See [Upgrades](/documentation/private-cloud/private-cloud-setup/#upgrades) for the commands. Upgrading the charts does not change the Qdrant version of your clusters.

## Exposing a Cluster

By default, a QdrantCluster is exposed only through an internal `ClusterIP` Service. To expose it with a `LoadBalancer` or `NodePort` Service or an `Ingress`, and to restrict who can reach it, see [Exposing a Cluster](/documentation/private-cloud/security-exposure/#exposing-a-cluster) and [Network Policies](/documentation/private-cloud/security-exposure/#network-policies).

## Authentication and Authorization

Clusters have no API key by default. To set API keys, read-only keys, and JWT role based access control, see [Authentication and Authorization](/documentation/private-cloud/security-exposure/#authentication-and-authorization).

### Configuring TLS for Database Access

See [Configuring TLS for Database Access](/documentation/private-cloud/security-exposure/#configuring-tls-for-database-access).

### Configuring TLS for Inter-cluster Communication

See [Configuring TLS for Inter-cluster Communication](/documentation/private-cloud/security-exposure/#configuring-tls-for-inter-cluster-communication).

## Audit Logging

Audit logging records access-checked API requests as JSON entries, excluding authenticated telemetry and metrics requests. It is disabled by default and is enabled per cluster with `spec.config.audit` on the `QdrantCluster`. See [Audit Logging](/documentation/private-cloud/logging-monitoring/#audit-logging) for the configuration and for how to collect the entries.

## GPU support

Starting with Qdrant 1.13 and private-cloud version 1.6.1 you can create a cluster that uses GPUs to accelerate indexing.

As a prerequisite, you need to have a Kubernetes cluster with GPU support. You can check the [Kubernetes documentation](https://kubernetes.io/docs/tasks/manage-gpus/scheduling-gpus/) for generic information on GPUs and Kubernetes, or the documentation of your specific Kubernetes distribution.

Examples:

* [AWS EKS GPU support](https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/amazon-eks.html)
* [Azure AKS GPU support](https://docs.microsoft.com/en-us/azure/aks/gpu-cluster)
* [GCP GKE GPU support](https://cloud.google.com/kubernetes-engine/docs/how-to/gpus)
* [Vultr Kubernetes GPU support](https://blogs.vultr.com/whats-new-vultr-q2-2023)

Once you have a Kubernetes cluster with GPU support, you can create a QdrantCluster with GPU support:

```yaml
apiVersion: qdrant.io/v1
kind: QdrantCluster
metadata:
  name: qdrant-a7d8d973-0cc5-42de-8d7b-c29d14d24840
  labels:
    cluster-id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
    customer-id: "acme-industries"
spec:
  id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
  version: "v1.13.4"
  size: 1
  resources:
    cpu: 2
    memory: "8Gi"
    storage: "40Gi"
  gpu:
    gpuType: "nvidia"
```

Once the cluster pod has started, check its logs for a line such as `Found GPU device: ...` to confirm that Qdrant detects the GPU:

```shell
kubectl logs qdrant-a7d8d973-0cc5-42de-8d7b-c29d14d24840-0
```

For more GPU configuration options, see the [Qdrant Private Cloud API Reference](/documentation/private-cloud/api-reference/).

## Ephemeral Snapshot Volumes

If you do not [create snapshots](https://api.qdrant.tech/api-reference/snapshots/create-snapshot), or there is no need
to keep them available after cluster restart, the snapshot storage classname can be set to `emptyDir`:

```yaml
apiVersion: qdrant.io/v1
kind: QdrantCluster
metadata:
  name: qdrant-a7d8d973-0cc5-42de-8d7b-c29d14d24840
  labels:
    cluster-id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
    customer-id: "acme-industries"
spec:
  id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
  version: "v1.13.4"
  size: 1
  resources:
    cpu: 2
    memory: "8Gi"
    storage: "40Gi"
  storageClassNames:
    snapshots: emptyDir
```

See [Kubernetes docs on emptyDir volumes](https://kubernetes.io/docs/concepts/storage/volumes/#emptydir) for more details,
on how k8s node ephemeral storage is allocated and used.

## Storing Snapshots in Object Storage

By default, each node of a cluster keeps its [snapshots](/documentation/snapshots/) on its own snapshot volume, which is sized like its database volume. You can store snapshots in Amazon S3 or an S3-compatible store instead. The cluster then needs no snapshot volume, and because all nodes read the same bucket, any node can serve any snapshot.

Requirements:

- Qdrant Private Cloud 1.17.0 or later.
- Qdrant v1.16.0 or later. A `prefix` needs Qdrant v1.19.2 or later.
- A bucket in a store that supports conditional writes (`If-None-Match`) and S3 checksum headers. The Operator needs both to copy existing snapshots.
- A store with a certificate signed by a public CA, or a plain `http://` endpoint. Qdrant trusts only the system root certificates and has no setting for a custom CA. An on-premises store with an internal CA cannot be used over `https://`.

### Configure the Bucket

Set `spec.config.storage.snapshots.s3` on the `QdrantCluster`. This example uses static access keys from a Secret in the namespace of the cluster:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: qdrant-snapshots-s3
  namespace: qdrant-private-cloud
stringData:
  access-key-id: "<ACCESS_KEY_ID>"
  secret-access-key: "<SECRET_ACCESS_KEY>"
---
apiVersion: qdrant.io/v1
kind: QdrantCluster
metadata:
  name: qdrant-a7d8d973-0cc5-42de-8d7b-c29d14d24840
  namespace: qdrant-private-cloud
  labels:
    cluster-id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
    customer-id: "acme-industries"
spec:
  id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
  version: "v1.20.0"
  size: 3
  resources:
    cpu: 2
    memory: "8Gi"
    storage: "40Gi"
  config:
    storage:
      snapshots:
        s3:
          bucket: qdrant-snapshots
          region: eu-central-1
          # Set for an S3-compatible store, such as MinIO
          #endpoint_url: http://minio.minio.svc:9000
          # One prefix per cluster. Requires Qdrant v1.19.2 or later
          prefix: a7d8d973-0cc5-42de-8d7b-c29d14d24840/
          credentials:
            secretRef:
              accessKeyId:
                name: qdrant-snapshots-s3
                key: access-key-id
              secretAccessKey:
                name: qdrant-snapshots-s3
                key: secret-access-key
```

| Field | Description |
|---|---|
| `bucket` | The bucket name. Required |
| `region` | The bucket region |
| `endpoint_url` | The S3 API URL. Set it for an S3-compatible store or a proxy |
| `prefix` | The key prefix for snapshots in the bucket. Requires Qdrant v1.19.2 or later |
| `timeout_sec`, `connect_timeout_sec`, `max_retries`, `retry_timeout_sec` | Request timeouts and retries. Require Qdrant v1.20.0 or later. The Operator leaves them out for older versions |
| `credentials` | How Qdrant authenticates to the store. See below |

Give each cluster its own bucket or prefix. The Operator does not check this. Full snapshot names do not include the node, so clusters that share a prefix can overwrite each other's snapshots.

`credentials` takes at most one of these options:

| Option | Use it when |
|---|---|
| `secretRef` | You use static access keys. `accessKeyId` and `secretAccessKey` each name a Secret and a key in the namespace of the cluster. The Operator passes them to Qdrant as environment variables, so the key values never appear in the `QdrantCluster` or in a ConfigMap |
| `containerCredentials` | An HTTP endpoint issues expiring credentials in exchange for a token. Set `uri` to the endpoint and `tokenSecretRef.name` to the Secret that holds the token. The Operator mounts the token as a file, so a rotated token reaches the running pods without a restart |
| None | The pods get credentials from their own cloud identity, for example EKS Pod Identity or IAM Roles for Service Accounts on AWS |

The `QdrantCluster` has no field for a credential value, only Secret references.

Qdrant pods can only reach DNS by default. Add an egress rule for the store to `operator.settings.features.clusterManagement.qdrant.networkPolicies.egress` in your Helm values. See [Network Policies](/documentation/private-cloud/security-exposure/#network-policies).

### When the Change Takes Effect

Setting the field restarts no pod. Each node switches to the bucket the next time its pod is recreated, for example by a version upgrade, a resource change, a node drain, or an explicit restart. Until then, some nodes write snapshots to the bucket and others to their snapshot volume.

To switch every node now, restart the cluster by setting the `restartedAt` annotation on the `QdrantCluster` to the current time:

```bash
kubectl annotate qdrantcluster qdrant-a7d8d973-0cc5-42de-8d7b-c29d14d24840 \
  -n qdrant-private-cloud --overwrite restartedAt="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
```

If the cluster runs a Qdrant version that is too old for the settings, it keeps its snapshot volume and switches on the first restart after the upgrade.

The same rule applies to later changes to the bucket, prefix, endpoint, or Secret names: each pod uses the new settings after it is recreated. Keep the old credentials working until every pod has been recreated. Rotated keys in the same Secret also reach a pod only when it restarts, so restart the cluster after you rotate static keys.

The Operator does not move snapshots when the bucket, prefix, or endpoint changes. The old location keeps them.

### Move Existing Snapshots

When a node switches, its old snapshot volume is no longer mounted, and Qdrant no longer lists the snapshots on it. By default, the Operator keeps the volume and its snapshots, and it never deletes the volume.

To copy existing snapshots to the bucket, turn on snapshot migration in your Helm values:

```yaml
operator:
  settings:
    features:
      clusterManagement:
        snapshotMigration:
          enable: true
          # How long to keep an old snapshot volume after its snapshots are copied and verified.
          # Default is 0s: the volume is deleted as soon as the copy is verified.
          #pvcRetention: 168h
```

With migration on, the Operator runs one copy Job per node after the node switches. The Job uploads the old snapshot volume to the bucket, verifies every file, and never overwrites an existing object. Once the upload is verified, Qdrant lists those snapshots again, and the Operator deletes the old volume after `pvcRetention`. The Job skips snapshots without a valid checksum file, and they are lost when the volume is deleted.

The copy Job uses the same service account, node placement, egress rules, and credentials as the Qdrant pods. It does not read `SSL_CERT_FILE`, so a store that needs a custom root bundle cannot be used for migration.

Migration also applies when a node is replaced. Before the Operator deletes the old node's volumes, it uploads the old snapshot volume to the bucket.

### Switch Back to Snapshot Volumes

To stop using object storage, remove `spec.config.storage.snapshots` from the `QdrantCluster`. Each node returns to its snapshot volume when its pod is next recreated. Restoring a [backup](/documentation/private-cloud/backups/) taken before the switch has the same effect.

With migration on, the Operator copies the bucket back to every node once no pod uses the bucket anymore. Each node gets every snapshot in the bucket, so make sure that the snapshot volumes are large enough for the snapshots of all nodes together. Keep the referenced Secrets until the copy ends.

With migration off, the snapshots stay in the bucket, and the Operator emits a Warning event that says where they are.

### Check the Status

The `QdrantCluster` status shows where each node keeps its snapshots:

```bash
kubectl get qdrantcluster qdrant-a7d8d973-0cc5-42de-8d7b-c29d14d24840 -n qdrant-private-cloud \
  -o jsonpath='{range .status.nodes.*}{.name}{"\t"}{.snapshotBackend}{"\t"}{.snapshotMigration.state}{"\n"}{end}'
```

- `snapshotBackend` is `volume` or `object`.
- `snapshotMigration.state` is set only with migration on. It is `pending` until the upload is verified, then `migrated` and `pvcDeleted`. After a switch back, it is `restoring` until the copy back ends.

The `SnapshotStorageReady` condition is `False` when the Qdrant version cannot use the settings (`UnsupportedVersion`), or when a referenced Secret or key is missing (`SecretNotFound`, `SecretKeyNotFound`). The Operator also reports these problems, and copy Job problems, as Warning events:

| Event | Meaning | What to do |
|---|---|---|
| `SnapshotCopyWaiting` | A Secret or key that the settings reference does not exist | Create it. The Job starts on its own |
| `SnapshotCopyStuck` | The Job pod cannot pull its image, read its Secrets, or be scheduled | Fix the cause, or delete the Job so that the Operator starts a new one |
| `SnapshotCopyFailed` | The copy failed. The Job is kept so that you can read its logs | Fix the cause, then delete the Job. The new Job skips what is already copied |

### Snapshot Recovery and Disk Space

- Recover snapshots from an HTTP location, such as the download URL of a node. A `file://` location fails, because the snapshot is not on a local disk.
- Qdrant writes snapshot temporary files to the database volume instead of the snapshot volume. Shard snapshots, snapshot uploads, and partial snapshot downloads need about one shard or one file of free space there.
- Before Qdrant v1.21.0, a full snapshot leaves one collection snapshot per collection in the bucket. You can delete the ones that earlier versions left behind by hand.
- Before Qdrant v1.20.0, the timeout fields are not available. On Qdrant v1.16.0 to v1.18.x, set `AWS_TIMEOUT` with `spec.extraEnv`. Qdrant v1.19.x ignores every `AWS_*` client setting and uses its default timeout.

## Automatic Shard Rebalancing

Qdrant Private Cloud supports automatic shard rebalancing. Shards are continuously redistributed across the available nodes to keep data evenly distributed, including when you scale up or down the number of nodes in a cluster. Automatic rebalancing applies to the whole cluster. If you manually move a shard while it's active, and that move leaves a node's shard count or size outside the target, the shard can be moved back to correct it. Disable automatic shard rebalancing first if you need to manually control shard placement.

To enable automatic shard rebalancing, you can set the `rebalancestrategy` field in the QdrantCluster spec:

```yaml
apiVersion: qdrant.io/v1
kind: QdrantCluster
metadata:
  name: qdrant-a7d8d973-0cc5-42de-8d7b-c29d14d24840
  labels:
    cluster-id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
    customer-id: "acme-industries"
spec:
  id: "a7d8d973-0cc5-42de-8d7b-c29d14d24840"
  version: "v1.15.1"
  size: 3
  rebalanceStrategy: by_count_and_size
  resources:
    cpu: 2
    memory: "8Gi"
    storage: "40Gi"
```

For a list of all available rebalancing strategies, see the [Qdrant Private Cloud API Reference](/documentation/private-cloud/api-reference/#rebalancestrategy).

## Resharding

In Qdrant Cloud, you can change the number of shards in your existing collections without having to recreate the collection from scratch. This feature is called resharding and allows you to scale your collections up or down as needed. For more details see [Resharding](/documentation/cloud/cluster-scaling/#resharding).

