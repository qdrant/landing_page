---
title: Snapshots
short_description: "Back up and restore Qdrant collections with snapshots for archiving, disaster recovery, and replicating deployments."
description: "Create, list, and restore Qdrant snapshots to back up collections, recover from failures, and replicate vector search deployments across clusters."
partition: deploy
weight: 135
aliases:
  - /documentation/snapshots
  - /documentation/operations/snapshots
  - /documentation/concepts/snapshots/
---

# Snapshots {products="clusters[0.8.4],!serverless"}

Snapshots are `tar` archive files that contain data and configuration of a specific collection on a specific node at a specific time. In a distributed setup, when you have multiple nodes in your cluster, you must create snapshots for each node separately when dealing with a single collection.

This feature can be used to archive data or easily replicate an existing deployment. For disaster recovery, Qdrant Cloud users may prefer to use [Backups](/documentation/cloud/backups/) instead, which are physical disk-level copies of your data.

A collection level snapshot only contains data within that collection, including the collection configuration, all points and payloads. Collection aliases are not included and can be migrated or recovered [separately](/documentation/manage-data/collections/#collection-aliases).

For a step-by-step guide on how to use snapshots, see our [tutorial](/documentation/tutorials-operations/create-snapshot/).

## Create snapshot

<aside role="status">If you work with a distributed deployment, you have to create snapshots for each node separately. A single snapshot will contain only the data stored on the node on which the snapshot was created.</aside>

To create a new snapshot for an existing collection:

{{< code-snippet path="/documentation/headless/snippets/snapshots/create-collection-snapshot/" >}}

By default, the request waits until Qdrant has written the snapshot to the `snapshot_path`, and returns its description. To create the snapshot in the background instead, set the `wait` query parameter to `false`. The request then returns right away with HTTP 202 and no snapshot description, and you can poll [List snapshot](#list-snapshot) to see when the snapshot is ready. As of 1.21.0, the gRPC create and delete requests have the same `wait` field.

Use `wait=false` for large collections, where a request that waits can reach a client timeout while Qdrant keeps working, and a retry creates a duplicate snapshot.

### Delete snapshot {version="1.0.0"}

{{< code-snippet path="/documentation/headless/snippets/snapshots/delete-collection-snapshot/" >}}

Delete requests take the same `wait` parameter.

## List snapshot

List of snapshots for a collection:

{{< code-snippet path="/documentation/headless/snippets/snapshots/list-collection-snapshots/" >}}

## Retrieve snapshot

<aside role="status">Only available through the REST API for the time being.</aside>

To download a specified snapshot from a collection as a file:

{{< code-snippet path="/documentation/headless/snippets/snapshots/download-collection-snapshot/" >}}

## Restore snapshot

<aside role="status">Snapshots generated in one Qdrant cluster can only be restored to other Qdrant clusters running the same minor version or the next minor version. For instance, a snapshot captured from a v1.18.1 cluster can only be restored to clusters running version v1.18.x, where x is equal to or greater than 1, or v1.19.x</aside>

Snapshots can be restored in three possible ways:

1. [Recovering from a URL or local file](#recover-from-a-url-or-local-file) (useful for restoring a snapshot file that is on a remote server or already stored on the node)
3. [Recovering from an uploaded file](#recover-from-an-uploaded-file) (useful for migrating data to a new cluster)
3. [Recovering during start-up](#recover-during-start-up) (useful when running a self-hosted single-node Qdrant instance)

Regardless of the method used, Qdrant will extract the shard data from the snapshot and properly register shards in the cluster.
If there are other active replicas of the recovered shards in the cluster, Qdrant will replicate them to the newly recovered node by default to maintain data consistency.

### Recover from a URL or local file {version="0.11.3"}

This method of recovery requires the snapshot file to be downloadable from a URL or exist as a local file on the node (like if you [created the snapshot](#create-snapshot) on this node previously). If instead you need to upload a snapshot file, see the next section.

To recover from a URL or local file use the [snapshot recovery endpoint](https://api.qdrant.tech/master/api-reference/snapshots/recover-from-snapshot). This endpoint accepts either a URL like `https://example.com` or a [file URI](https://en.wikipedia.org/wiki/File_URI_scheme) like `file:///tmp/snapshot-2022-10-10.snapshot`. If the target collection does not exist, it will be created.

{{< code-snippet path="/documentation/headless/snippets/snapshots/recover-collection-snapshot-from-url/" >}}

<aside role="status">When recovering from a URL, the URL must be reachable by the Qdrant node that you are restoring. In Qdrant Cloud, restoring via URL is not supported since all outbound traffic is blocked for security purposes. You may still restore via file URI or via an uploaded file.</aside>

To reduce the risk of server-side request forgery, you can disable recovery from URLs with `service.enable_snapshot_url_recovery: false`. Snapshot shard transfers between cluster peers keep working when it is disabled. As of 1.21.0, a node then downloads shard snapshots only from the source peer's host.

As of 1.21.0, you can instead restrict recovery to trusted locations with `service.snapshot_url_recovery_allowlist`, or with the comma-separated `QDRANT__SERVICE__SNAPSHOT_URL_RECOVERY_ALLOWLIST` environment variable:

```yaml
service:
  snapshot_url_recovery_allowlist:
    - https://snapshots.example.com
    - https://storage.example.com:9000/my-bucket/snapshots
    - https://*.storage.example.com/snapshots-*
```

If you set the list, Qdrant rejects a remote URL that matches no entry with a 403 error, before it connects. An entry has the format `scheme://host[:port][/path/prefix]`. The scheme and the port must match exactly, the host must match exactly unless it contains `*`, and the URL path must be the entry path or a sub-path of it. `*` is a wildcard in the host and in the path. Qdrant checks every redirect against the list, and an empty list allows no remote URLs. Matching is on the URL, not on the address it resolves to. Snapshot shard transfers between cluster peers keep working.

### Recover from an uploaded file

The snapshot file can also be uploaded as a file and restored using the [recover from uploaded snapshot](https://api.qdrant.tech/master/api-reference/snapshots/recover-from-uploaded-snapshot). This endpoint accepts the raw snapshot data in the request body. If the target collection does not exist, it will be created.

```bash
curl -X POST 'http://{qdrant-url}:6333/collections/{collection_name}/snapshots/upload?priority=snapshot' \
    -H 'api-key: ********' \
    -H 'Content-Type:multipart/form-data' \
    -F 'snapshot=@/path/to/snapshot-2022-10-10.snapshot'
```

This method is typically used to migrate data from one cluster to another, so we recommend setting the [priority](#snapshot-priority) to "snapshot" for that use-case.

### Recover during start-up

<aside role="alert">This method cannot be used in a multi-node deployment and cannot be used in Qdrant Cloud.</aside>

If you have a single-node deployment, you can recover any collection at start-up and it will be immediately available.
Restoring snapshots is done through the Qdrant CLI at start-up time via the `--snapshot` argument which accepts a list of pairs such as `<snapshot_file_path>:<target_collection_name>`

For example:

```bash
./qdrant --snapshot /snapshots/test-collection-archive.snapshot:test-collection --snapshot /snapshots/test-collection-archive.snapshot:test-copy-collection
```

The target collection **must** be absent otherwise the program will exit with an error.

If you wish instead to overwrite an existing collection, use the `--force_snapshot` flag with caution.

### Snapshot priority

When recovering a snapshot to a non-empty node, there may be conflicts between the snapshot data and the existing data. The "priority" setting controls how Qdrant handles these conflicts. The priority setting is important because different priorities can give very
different end results. The default priority may not be best for all situations.

The available snapshot recovery priorities are:

- `replica`: _(default)_ prefer existing data over the snapshot.
- `snapshot`: prefer snapshot data over existing data.
- `no_sync`: restore snapshot without any additional synchronization.

To recover a new collection from a snapshot, you need to set
the priority to `snapshot`. With `snapshot` priority, all data from the snapshot
will be recovered onto the cluster. With `replica` priority _(default)_, you'd
end up with an empty collection because the collection on the cluster did not
contain any points and that source was preferred.

`no_sync` is for specialized use cases and is not commonly used. It allows
managing shards and transferring shards between clusters manually without any
additional synchronization. Using it incorrectly will leave your cluster in a
broken state.

To recover from a URL, you specify an additional parameter in the request body:

{{< code-snippet path="/documentation/headless/snippets/snapshots/recover-snapshot-with-priority/" >}}

## Snapshots for the whole storage {version="0.8.5"}

Sometimes it might be handy to create snapshot not just for a single collection, but for the whole storage, including collection aliases.
Qdrant provides a dedicated API for that as well. It is similar to collection-level snapshots, but does not require `collection_name`. The create and delete requests take the same `wait` parameter.

<aside role="alert">Full storage snapshots are only suitable for single-node deployments. <a href="/documentation/scaling/distributed_deployment/">Distributed</a> mode is not supported as it doesn't contain the necessary files for that.</aside>

<aside role="status">Full storage snapshots can be created and downloaded from Qdrant Cloud, but you cannot restore a Qdrant Cloud cluster from a whole storage snapshot since that requires use of the Qdrant CLI. You can use <a href="/documentation/cloud/backups/">Backups</a> instead.</aside>

### Create full storage snapshot

{{< code-snippet path="/documentation/headless/snippets/snapshots/create-full-snapshot/" >}}

### Delete full storage snapshot {version="1.0.0"}

{{< code-snippet path="/documentation/headless/snippets/snapshots/delete-full-snapshot/" >}}

### List full storage snapshots

{{< code-snippet path="/documentation/headless/snippets/snapshots/list-full-snapshots/" >}}

### Download full storage snapshot

<aside role="status">Only available through the REST API for the time being.</aside>

{{< code-snippet path="/documentation/headless/snippets/snapshots/download-full-snapshot/" >}}

## Restore full storage snapshot

Restoring snapshots can only be done through the Qdrant CLI at startup time.

For example:

```bash
./qdrant --storage-snapshot /snapshots/full-snapshot-2022-07-18-11-20-51.snapshot
```

## Storage

Created, uploaded and recovered snapshots are stored as `.snapshot` files. By default, they're stored on the [local file system](#local-file-system). You may
also configure to use an [S3 storage](#s3) service for them. As of v1.20.0, you can also use [Google Cloud Storage](#google-cloud-storage) or [Azure Blob Storage](#azure-blob-storage).

### Local file system

By default, snapshots are stored at `./snapshots` or at `/qdrant/snapshots` when using our Docker image.

The target directory can be controlled through the [configuration](/documentation/ops-configuration/configuration/):

```yaml
storage:
  # Specify where you want to store snapshots.
  snapshots_path: ./snapshots
```

Alternatively you may use the environment variable `QDRANT__STORAGE__SNAPSHOTS_PATH=./snapshots`.

*Available as of v1.3.0*

While a snapshot is being created, temporary files are placed in the configured
storage directory by default. In case of limited capacity or a slow
network attached disk, you can specify a separate location for temporary files:

```yaml
storage:
  # Where to store temporary files
  temp_path: /tmp
```

### S3 {version="1.10.0"}

Rather than storing snapshots on the local file system, you may also configure
to store snapshots in an S3-compatible storage service. To enable this, you must
configure it in the [configuration](/documentation/ops-configuration/configuration/) file.

For example, to configure for AWS S3:

```yaml
storage:
  snapshots_config:
    # Use 's3' to store snapshots on S3
    snapshots_storage: s3

    s3_config:
      # Bucket name
      bucket: your_bucket_here

      # Bucket region (e.g. eu-central-1)
      region: your_bucket_region_here

      # Storage access key
      # Can be specified either here or in the `QDRANT__STORAGE__SNAPSHOTS_CONFIG__S3_CONFIG__ACCESS_KEY` environment variable.
      access_key: your_access_key_here

      # Storage secret key
      # Can be specified either here or in the `QDRANT__STORAGE__SNAPSHOTS_CONFIG__S3_CONFIG__SECRET_KEY` environment variable.
      secret_key: your_secret_key_here

      # S3-Compatible Storage URL
      # Can be specified either here or in the `QDRANT__STORAGE__SNAPSHOTS_CONFIG__S3_CONFIG__ENDPOINT_URL` environment variable.
      endpoint_url: your_url_here
```

Fields you leave unset in `s3_config` are read from the `AWS_*` environment variables and the default AWS credential chain.

### Google Cloud Storage {version="1.20.0"}

To store snapshots in Google Cloud Storage (GCS), set `snapshots_storage` to `gcs` and configure `gcs_config` in the [configuration](/documentation/ops-configuration/configuration/) file:

```yaml
storage:
  snapshots_config:
    # Use 'gcs' to store snapshots on Google Cloud Storage
    snapshots_storage: gcs

    gcs_config:
      # Bucket name
      # Can also be specified in the `QDRANT__STORAGE__SNAPSHOTS_CONFIG__GCS_CONFIG__BUCKET` environment variable.
      bucket: your_bucket_here

      # Optional: path to a service account JSON key file
      service_account_path: /path/to/service-account.json

      # Optional: custom endpoint, for example for an emulator such as fake-gcs-server
      # endpoint_url: your_url_here
```

Use one of these authentication options:

- `service_account_path`: path to a service account JSON key file.
- `service_account_key`: the contents of a service account JSON key, inline.
- `application_credentials_path`: path to an application credentials file.

If you set none of them, Qdrant uses Application Default Credentials. These come from the `GOOGLE_*` environment variables, the gcloud configuration, or the metadata server on Compute Engine and GKE.

You can also set each option with an environment variable.

### Azure Blob Storage {version="1.20.0"}

To store snapshots in an Azure Blob Storage container, set `snapshots_storage` to `azure` and configure `azure_config` in the [configuration](/documentation/ops-configuration/configuration/) file:

```yaml
storage:
  snapshots_config:
    # Use 'azure' to store snapshots on Azure Blob Storage
    snapshots_storage: azure

    azure_config:
      # Storage account name, without the `.blob.core.windows.net` suffix
      account: your_account_here

      # Container name
      container: your_container_here

      # Optional: shared access key of the storage account
      # Can also be specified in the `QDRANT__STORAGE__SNAPSHOTS_CONFIG__AZURE_CONFIG__ACCESS_KEY` environment variable.
      access_key: your_access_key_here

      # Optional: custom endpoint, for example for an emulator such as Azurite
      # endpoint_url: your_url_here
```

`account` and `container` are required. Use one of these authentication methods:

- `access_key`: the shared access key of the storage account.
- `sas_token`: a shared access signature token.
- `client_id`, `client_secret`, and `tenant_id`: a Microsoft Entra ID service principal.

If you set none of them, Qdrant uses the default credential chain. This chain reads the `AZURE_*` environment variables, then falls back to a managed identity or the Azure CLI.

You can also set each option with an environment variable.

### Share a bucket between deployments {version="1.20.0"}

Each of `s3_config`, `gcs_config`, and `azure_config` accepts an optional `prefix`. Qdrant stores objects as `<prefix>/snapshots/...`, so several deployments can share one bucket or container without overwriting each other's snapshots.

```yaml
storage:
  snapshots_config:
    snapshots_storage: gcs

    gcs_config:
      bucket: your_bucket_here

      # Snapshots are stored under `staging-eu/snapshots/`
      prefix: staging-eu
```

Or use an environment variable, for example `QDRANT__STORAGE__SNAPSHOTS_CONFIG__AZURE_CONFIG__PREFIX`.

Qdrant drops leading, trailing, and repeated slashes from the prefix. An empty prefix has no effect, and omitting it keeps the current layout. Snapshot names that the API returns don't include the prefix.

<aside role="status">

If a configuration block is present for a backend that `snapshots_storage` doesn't select, Qdrant logs a warning at startup and ignores the block.

</aside>

Apart from Snapshots, Qdrant also provides the [Qdrant Migration Tool](https://github.com/qdrant/migration) that supports:

- Migration between Qdrant Cloud instances.
- Migrating vectors from other providers into Qdrant.
- Migrating from Qdrant OSS to Qdrant Cloud.

Follow our [migration guide](/documentation/migrate-to-qdrant/) to learn how to effectively use the Qdrant Migration tool.
