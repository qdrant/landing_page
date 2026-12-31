---
title: Cloud Inference
short_description: "Choose a hosted embedding model and use it to index and query data on Qdrant Managed Cloud."
weight: 30
---

# Qdrant Cloud Inference

![Qdrant Cloud Inference](/docs/qdrant-cloud-inference.png)

Clusters on Qdrant Managed Cloud can use [Qdrant Cloud Inference](/documentation/cloud/inference/) to generate embeddings. For a list of available models and their dimensions, visit the Inference tab of the Cluster Detail page in the Qdrant Cloud Console. You can also enable Cloud Inference for a cluster from this tab.

Qdrant-hosted models are free to use on every Managed Cloud cluster. Free-tier clusters can only use a subset of the models.

Inference of short payloads, such as most search queries, is handled in the same network as the Qdrant Cloud cluster, reducing latency for search inputs. This applies to  Qdrant-hosted models and is fully transparent. Longer search inputs and upserts are handled by a dedicated remote inference service.

Before using a Cloud-hosted embedding model, ensure that your collection has been configured for vectors with the correct dimensionality. The Inference tab of the Cluster Detail page in the Qdrant Cloud Console lists the dimensionality for each supported embedding model.

## Text Inference

Let's consider an example of using Cloud Inference with a text model that produces dense vectors. This example creates one point and uses a simple search query with a `Document` Inference Object.

{{< code-snippet path="/documentation/headless/snippets/cloud-inference/simple/" >}}

Usage examples, specific to each cluster and model, can also be found in the Inference tab of the Cluster Detail page in the Qdrant Cloud Console.

Note that each model has a context window, which is the maximum number of tokens that can be processed by the model in a single request. If the input text exceeds the context window, it is truncated to fit within the limit. The context window size is displayed in the Inference tab of the Cluster Detail page.

For dense vector models, you also have to ensure that the vector size configured in the collection matches the output size of the model. If the vector size does not match, the upsert will fail with an error.

## Image Inference

The models hosted by Qdrant Cloud are text models. To embed images, choose one of these options:

- **A multimodal model from an external provider.** Cloud Inference can route `Image` inference objects to a provider's multimodal model, such as Jina AI's `jinaai/jina-clip-v2` or Cohere's `cohere/embed-v4.0`. These models place images and text in one vector space, so you can search images with a text query. See [External Providers](/documentation/inference/external-inference-providers/) for examples.
- **Local inference with FastEmbed.** [FastEmbed](/documentation/fastembed/) runs image models such as `Qdrant/clip-ViT-B-32-vision` on your machine. In Python, set `cloud_inference=False` to let the client embed locally with FastEmbed before sending the vectors to Qdrant. See [Local Inference Compatibility](#local-inference-compatibility).
- **Text embeddings of image descriptions.** If your images come with captions, alt text, or other descriptions, embed that text with a text model hosted by Qdrant Cloud.

With an external provider, you can pass the image as a URL or as a base64-encoded string, depending on what the provider accepts. Each model limits the file size and formats it accepts. Refer to the provider's documentation for details.

## Automatic Query and Passage Prefixes

Some embedding models are trained to expect different text prefixes for query inputs versus passage or document inputs. Using the wrong prefix or omitting one can degrade retrieval quality.

Qdrant Cloud Inference automatically applies the correct prefix for the model you're using, based on whether the request is a search query or an upsert. For example, when you upsert a document using a model from the E5 family, the proxy prepends `passage: ` to each input text. When you query with the same model, it prepends `query: ` instead. You don't need to add these prefixes yourself.

If your input text already starts with the correct prefix, it's left unchanged, so you don't end up with a double prefix.

This behavior applies to supported Qdrant-hosted models. Models accessed through [external providers](/documentation/inference/external-inference-providers/), such as `openai/`, `cohere/`, or `jinaai/`, are handled by those providers.

## Local Inference Compatibility {products="!serverless"}

The Python SDK offers a unique capability: it supports both [local](/documentation/fastembed/fastembed-semantic-search/) and cloud inference through an identical interface.

You can easily switch between local and cloud inference by setting the `cloud_inference` flag when initializing the QdrantClient. For example:

```python
client = QdrantClient(
    url="https://your-cluster.qdrant.io",
    api_key="<your-api-key>",
    cloud_inference=True,  # Set to False to use local inference
)
```

This flexibility allows you to develop and test your applications locally or in continuous integration (CI) environments without requiring access to cloud inference resources.

* When `cloud_inference` is set to `False`, inference is performed locally using `fastembed`.
* When set to `True`, inference requests are handled by Qdrant Cloud.