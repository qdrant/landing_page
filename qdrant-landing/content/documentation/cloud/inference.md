---
title: Inference
short_description: "Generate dense, sparse, and multimodal embeddings inside Qdrant Cloud, or proxy to OpenAI, Cohere, Jina, and OpenRouter without external infrastructure."
description: "Generate dense, sparse, and multimodal embeddings inside Qdrant Cloud, or proxy requests to OpenAI, Cohere, Jina, and OpenRouter without managing inference servers."
weight: 45
---

# Inference in Qdrant Managed Cloud

[Inference](/documentation/inference/) is the process of creating vector embeddings from text, images, or other data types using a machine learning model.

Qdrant Managed Cloud allows you to use inference directly in the cloud, without the need to set up and maintain your own inference infrastructure. You can use [embedding models hosted on Qdrant Cloud](#qdrant-hosted-models), or use [externally hosted models](#external-models).

<aside role="status">
    Inference is executed within the EU for Qdrant clusters in EU regions and in the US for Qdrant clusters in all other regions. Free models are hosted in the US region only, but can be called from any region.
</aside>

## Enabling/Disabling Inference

Inference is enabled by default for all new clusters created after July 7, 2025. You can enable it for existing clusters directly from the Inference tab of the Cluster Details page in the Qdrant Cloud Console. Activating inference triggers a restart of your cluster to apply the new configuration.

## Using Inference

Use inference through the Qdrant SDKs and the REST or gRPC APIs when upserting points and when querying the database. Refer to the [Inference documentation](/documentation/inference/) for details.

## Embedding Models

Clusters on Qdrant Managed Cloud can access embedding models that are hosted on Qdrant Cloud and models that are hosted externally by other providers.

{{< tabs >}}
{{< tab label="Cloud Console" >}}

The Inference tab of the Cluster Details page in the Qdrant Cloud Console lists the models that are available to the cluster.

{{< /tab >}}
{{< tab label="qcloud CLI" >}}

1. Find the ID of the cluster.

   ```sh
   qcloud cluster list
   ```

1. Get the cloud provider and region of the cluster.

   ```sh
   qcloud cluster describe <CLUSTER_ID>
   ```

1. List the models that Qdrant Cloud offers in that region, with the vector type, the output dimensions, the token limit, and the price per million tokens. The listing is the same for every account.

   ```sh
   qcloud inference models list --cloud-provider <CLOUD_PROVIDER> --cloud-region <CLOUD_REGION>
   ```

{{< /tab >}}
{{< /tabs >}}

### Qdrant-Hosted Models

The following models are available:

#### Dense Models

{{< cloud-inference-models type="dense" >}}

Qdrant-hosted models embed text. For image embeddings, use a multimodal model from an [external provider](#external-models), such as Jina AI or Cohere, or run an image model locally with [FastEmbed](/documentation/fastembed/).

#### Sparse Models

{{< cloud-inference-models type="sparse" >}}

#### Multivector Models

{{< cloud-inference-models type="multivector" >}}

#### Billing for Qdrant-Hosted Models

Usage of paid embedding models is billed based on the number of tokens processed by the model. The cost is calculated per 1,000,000 tokens. The price depends on the model and is displayed on the Inference tab of the Cluster Details page. You can also see the current usage of each model there.

Free models are also available on free-tier clusters.

### External Models

Qdrant Cloud can act as a proxy for the following external embedding providers:

- OpenAI
- Cohere
- Jina AI
- OpenRouter

This enables you to [access any of the embedding models provided by these providers through the Qdrant API](/documentation/inference/external-inference-providers/).

#### Billing for External Models

To use an external provider's embedding model, you need an API key from that provider. Billing is managed directly through the external provider, based on API key usage. Refer to each external embedding model provider's website for pricing details.
