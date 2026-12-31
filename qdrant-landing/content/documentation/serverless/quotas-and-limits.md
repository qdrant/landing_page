---
title: Quotas and Limits
short_description: "Account, space, collection, write, and search limits for Qdrant Serverless."
description: "Reference of Qdrant Serverless quotas and limits: spaces per account, storage per collection, vector and payload index limits, request and payload sizes, and search limits."
weight: 50
---

# Quotas and Limits

Spaces share capacity with other workloads, so Serverless enforces stricter limits than a dedicated cluster. Requests that exceed a limit are rejected.

## Account and Space Quotas

| Quota | Limit |
|---|---|
| Spaces per account | 20, which can be raised on request |
| Collections per space | 100,000 |
| Storage per collection | Set per space with **Max Storage per Collection**, 2 GiB on a new space and up to 10 GiB. Once a collection reaches the limit, writes are rejected, while searches and deletes keep working. |
| Indexed storage per collection | Set per space with **Max Indexed Storage per Collection**, 1 GiB on a new space, which is also the maximum. Reaching the limit triggers an [alert](/documentation/serverless/monitoring/#alerts). |
| API keys per space | 20 |

Each space can also limit its total storage and its monthly spend. See [Cost Control and Quotas](/documentation/serverless/spaces/#cost-control-and-quotas).

## Collection Limits

These apply when you create a collection.

| Limit | Maximum |
|---|---|
| Dense vector dimensions | 4096 |
| Multivector dimensions | 512 |
| Dense vectors per collection | 10 |
| Sparse vectors per collection | 10 |
| Payload indexes per collection | 10 |
| Payload index field path | 128 bytes |
| Collection name | 255 characters: letters, numbers, periods, hyphens, and underscores. Can't start with a period or a hyphen. |

## Write Limits

| Limit | Maximum |
|---|---|
| Request size | 32 MiB |
| Payload per point | 32 KiB, including payload merged in by a set payload request |
| Array length in an indexed payload field | 1024 elements |
| Sparse vector entries | 4096 |
| Multivector values per point | 65,536 (rows × dimensions), for example 128 rows at 512 dimensions or 512 rows at 128 dimensions |

## Search Limits

| Limit | Maximum |
|---|---|
| Results per request | 1000, including offset. Each prefetch can request up to 1000 on its own. |
| Prefetch stages | 32, nested up to 4 levels deep |
| Filter conditions | 64, nested up to 4 levels deep |
| Queries per batch | 64 |
