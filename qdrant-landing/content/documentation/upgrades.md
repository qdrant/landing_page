---
title: Upgrades
short_description: "Upgrade Qdrant safely on Cloud, Kubernetes, or Docker with rolling restarts, replica-aware planning, and SDK compatibility checks."
description: "Upgrade Qdrant clusters across Cloud, Kubernetes, Docker, and Compose with rolling restarts, version compatibility rules, and zero-downtime planning."
partition: deploy
weight: 140
aliases:
  - /documentation/upgrades
  - /documentation/operations/upgrades
---

# Upgrading Qdrant {products="!serverless"}

If you are several versions behind, multiple updates might be required to reach the latest version. When upgrading Qdrant, upgrade to the latest patch version of each intermediate minor version first. For example, if you are running version 1.15 and want to upgrade to 1.17, you must first upgrade all cluster nodes to 1.16.3 before upgrading to 1.17. A Qdrant node with version 1.17 will be compatible with a node with version 1.16, but not with a node with version 1.15. If you run a single node cluster, you also cannot skip versions to ensure that all data migrations are properly applied. Qdrant Cloud does this automatically for you.

If all collections of a cluster have a replication factor of at least **2**, the update process will be zero-downtime as long as you restart the Qdrant nodes in a rolling fashion. This means that you should restart the nodes one after another, allowing the cluster to maintain availability during the update process. If you have a single-node cluster or a collection with a replication factor of **1**, the update process will require a short downtime period to restart your cluster with the new version.

You need to ensure that your client applications and used SDKs are compatible with the target version. Keep your client SDK within one minor version of your cluster version. Larger gaps might work, but are not tested.

Update the cluster first, then update the client SDKs. This prevents your applications from using features that the older cluster version does not support yet. If you upgrade across several minor versions, for example from 1.15 to 1.19, update the client SDKs after the cluster reaches the target version.

## Upgrading to v1.21

You can roll back collections created on version 1.21 only to version 1.20.2 or later. Versions before 1.21 ignore `indexing_effort` and use an `ef_construct` of 100.

As of v1.21.0, the default `indexing_algorithm` is `auto`, which builds large segments with [PiPNN](/documentation/manage-data/indexing/#indexing-algorithm-and-pipnn) instead of HNSW insertion. Nothing is rebuilt on upgrade, and existing collections move over gradually as their segments are rebuilt from scratch. To keep the previous build method, set `indexing_algorithm` to `hnsw`.

As of v1.21.0, if you set `m` to 0 to turn off the main HNSW graph, for example for [multitenancy](/documentation/manage-data/multitenancy/#calibrate-performance), Qdrant may build one anyway to support a full-text index or another payload index with many values per point. To prevent that, set [`enable_hnsw: false`](/documentation/manage-data/indexing/#disable-the-creation-of-extra-edges-for-payload-fields) on that field's payload index.

As of v1.21.0, Qdrant limits [payloads](/documentation/manage-data/payload/#create-point-with-payload) to 100 nesting levels and [prefetches](/documentation/search/hybrid-queries/) to 64 nesting levels. It rejects deeper requests, including some that older versions accepted.

As of v1.21.0, Qdrant fixes several wrong stems of the Greek [`snowball` stemmer](/documentation/manage-data/indexing/#stemmer). For example, `πιάνε` now stems to `πιαν` instead of `πιαανν`. Stems for other languages don't change. Qdrant computes stems when it indexes data, so data indexed with the Greek stemmer before v1.21 can stop matching queries for the affected words after the upgrade. To fix this, delete and recreate full-text payload indexes that use the `snowball` stemmer with `language: greek`, and re-ingest sparse vectors that server-side BM25 inference produced with the Greek stemmer. The same applies to Qdrant Edge, for `bm25_embed` and text indexes.

## Upgrading to v1.20

As of v1.20.0, the internal gRPC API enforces authentication by default when an API key is configured. If your cluster sets only `read_only_api_key`, peers lose peer-to-peer communication after the upgrade. Set `api_key`, or set `enforce_internal_auth` to `false`. If your cluster sets only `alt_api_key` and runs v1.19.0 or v1.19.1, upgrade to v1.19.2 first, because earlier versions don't forward `alt_api_key` on internal requests. External tools that call the internal port must send the `api-key` header. For details, see [Enforce Authentication on Internal Communication](/documentation/security/#enforce-authentication-on-internal-communication).

## Qdrant Cloud

For Qdrant Cloud, see [Cluster Upgrades](/documentation/cloud/cluster-upgrades/).

## Kubernetes

If you are using Helm, you can upgrade your Qdrant cluster by upgrading the Helm release. For example:

```bash
helm upgrade qdrant qdrant/qdrant --version <target-version> -n <namespace>
```

Kubernetes will automatically perform a rolling update of the Qdrant StatefulSet.

## Docker

If you run Qdrant using Docker, you can upgrade to a new version by pulling the new image and restarting the Qdrant containers one after another. For example:

```bash
docker pull qdrant/qdrant
docker stop qdrant
docker run --name qdrant -d -p 6333:6333 \
    -v $(pwd)/path/to/data:/qdrant/storage \
    qdrant/qdrant
```

## Docker Compose

If you run Qdrant using Docker Compose, you can upgrade to a new version by updating the image version in your `docker-compose.yml` file and restarting the Qdrant service.
