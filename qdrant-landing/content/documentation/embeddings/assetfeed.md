---
title: AssetFeed
weight: 100
short_description: "Embed documents and queries with AssetFeed assetfeed-embed-v1 through the OpenAI SDK, search them in Qdrant, and optionally rerank the hits."
description: "Use AssetFeed assetfeed-embed-v1 with Qdrant: dimensions, document and query input types, OpenAI-compatible API, and optional reranking with assetfeed-rerank-v1."
directory:
  summary: "Text embeddings with 1024, 512, or 256 dimensions and separate document and query input types, plus a reranker."
  input: [Text]
  vectors: [Dense]
  runs: [Provider API]
---

# AssetFeed

[AssetFeed](https://assetfeed.com/models/embeddings) provides the text embedding model `assetfeed/assetfeed-embed-v1` through an API that follows the OpenAI embeddings format. Your application embeds text with the OpenAI SDK or plain HTTP requests and sends the vectors to Qdrant. AssetFeed also offers a [reranker](https://assetfeed.com/models/reranker), which this page uses to reorder the search results.

## Models

| Model | Dimensions | Max Tokens per Input | Role |
|---|---|---|---|
| `assetfeed/assetfeed-embed-v1` | 1024 (default), 512, 256 | 512 for queries, 1,024 for documents | Documents and queries |
| `assetfeed/assetfeed-rerank-v1` | | 4,096 per document | Reranking |

Set the `input_type` field to `document` for the texts you store and to `query` for the searches you run. Choose a smaller size with the `dimensions` parameter, and create the Qdrant collection with the same size. A request accepts up to 64 inputs. The reranker accepts up to 100 documents per request.

## Setup

Install the OpenAI SDK, the Qdrant client, and `requests`, which the reranking example uses:

- Python: `pip install openai qdrant-client requests`
- TypeScript: `npm install @qdrant/js-client-rest`

Create a client for the AssetFeed API, the Qdrant client, and a collection sized for the model. These examples read your API key, which you can create on the [AssetFeed API keys page](https://assetfeed.com/api-keys), from the `ASSETFEED_API_KEY` environment variable. The Python example uses the OpenAI SDK with the AssetFeed `base_url`, and the TypeScript example calls the API with `fetch`.

{{< code-snippet path="/documentation/headless/snippets/embeddings/assetfeed/" block="setup" >}}

For 512 or 256 dimensions, pass `dimensions` in the embeddings request and set the collection `size` to the same value.

## Embed Documents

Embed documents with `input_type` set to `document`. The OpenAI SDK has no `input_type` argument, so the Python example passes it through `extra_body`. Each item in the response carries the `index` of its input, which this example uses as the point ID:

{{< code-snippet path="/documentation/headless/snippets/embeddings/assetfeed/" block="embed-documents" >}}

Documents longer than 1,024 tokens are truncated. See [Upload Points](/documentation/manage-data/points/#upload-points) for batching on the Qdrant side.

## Embed Queries

Embed queries with `input_type` set to `query`. Queries and documents use the same model, so a query vector can be compared directly with the document vectors in the collection:

{{< code-snippet path="/documentation/headless/snippets/embeddings/assetfeed/" block="embed-queries" >}}

Queries longer than 512 tokens are truncated.

## Rerank the Results

To reorder the hits, send the query and the hit texts to the `/rerank` endpoint. The response lists the documents by `index` with a `relevance_score`, best first. See the [reranker page](https://assetfeed.com/models/reranker) for the full request format:

{{< code-snippet path="/documentation/headless/snippets/embeddings/assetfeed/" block="rerank" >}}

## Store and Search the Vectors

{{< embedding-next-steps >}}

## Next Steps

- [Use Binary Quantization](/documentation/manage-data/quantization/#binary-quantization) to store vectors in less memory.
- [AssetFeed embeddings documentation](https://assetfeed.com/models/embeddings).
- [AssetFeed reranker documentation](https://assetfeed.com/models/reranker).
- [Filter search results](/documentation/search/filtering/) by payload fields.
- [Combine AssetFeed vectors with sparse vectors](/documentation/search/hybrid-queries/) for hybrid search.
