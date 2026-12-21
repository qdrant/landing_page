---
title: "Compressed Multivector Search"
nav_title: "Compressed Multivectors"
date: 2026-08-21T16:15:41+02:00
short_description: "Combine the turbo4 datatype with multivector late interaction to cut on-disk vector size at a bounded recall cost."
description: "Store multivector late interaction embeddings with Qdrant's turbo4 datatype and query them alongside dense and sparse vectors."
weight: 14
aliases:
  - /documentation/tutorials-search-engineering/multivector-turbo4/
stack:
  - Python
example_resources:
  - label: Open Notebook
    url: https://githubtocolab.com/qdrant/examples/blob/master/multivector-turbo4/Multivector_Turbo4.ipynb
---

# Compressed Multivector Search

| Time: 25 min | Level: Intermediate | Output: [GitHub](https://github.com/qdrant/examples/blob/master/multivector-turbo4/Multivector_Turbo4.ipynb) | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://githubtocolab.com/qdrant/examples/blob/master/multivector-turbo4/Multivector_Turbo4.ipynb) |
| --- | ----------- | ----------- | ----------- |

[Multivectors](/documentation/tutorials-search-engineering/using-multivector-representations/) let a model like ColBERT represent a document as one vector per token instead of one vector per document, which improves retrieval quality through late interaction, at the cost of storing many more vectors per point. As of [Qdrant 1.19](/blog/qdrant-1.19.x/), Qdrant supports `turbo4`, a datatype that stores dense vectors on disk as 4-bit values per dimension instead of the 32 bits per dimension that `float32` uses. That's an eighth of the storage, which keeps the per-token cost of multivectors manageable.

A benchmark in [qdrant-labs/hybrid-comparisons](https://github.com/qdrant-labs/hybrid-comparisons), run across five BEIR datasets, compares `turbo4` applied to ColBERT multivectors against a `float32` baseline through the same MaxSim rescoring path this tutorial uses, measuring recall and NDCG at k=20 with a prefetch limit of 100. `turbo4` with no further quantization tracked the baseline closely: NDCG@20 down 0.4%, recall@20 down 0.6%, and p50 latency up 4.1%. That holds only for the no-quantization datatype itself; stacking 1-bit TurboQuant quantization on top of `turbo4` gave up far more, recall@20 down 4.1% and p50 latency up 27.5%, so quality preservation is a claim about `turbo4` alone, not about every quantization level built on it.

{{< chart id="turbo4/quality-vs-baseline" caption="turbo4 with no further quantization retains 99.6% of float32's NDCG@20 and 99.4% of its recall@20. Stacking 1-bit TurboQuant quantization on top of turbo4 retains substantially less on both metrics." >}}

`turbo4` is inspired by [Google's TurboQuant](https://research.google/blog/turboquant-redefining-ai-efficiency-with-extreme-compression/) quantization technique: each vector is mathematically rotated so its information spreads evenly across all dimensions, which keeps the loss during compression low. Each rotated value is then stored as one of 16 levels, which fits in 4 bits and shrinks the vector to an eighth of its original size. `turbo4` is a standalone datatype rather than a wrapper around TurboQuant, so you can quantize it further. For example, you can combine `turbo4` with 1-bit TurboQuant quantization.

This tutorial focuses on a case that datatype comparisons usually skip: `turbo4` on multivector representations. You'll build a product search collection that stores a ColBERT late interaction vector as `turbo4`, alongside a BM25 sparse vector. You'll [prefetch](/documentation/search/hybrid-queries/) a cheap candidate set with BM25 first, then rescore only those candidates with the more expensive ColBERT multivector, since running late interaction over the full collection would be far slower than needed to get an accurate final ranking.

This tutorial assumes you're comfortable with [named vectors](/documentation/manage-data/vectors/#named-vectors), [multivectors and late interaction](/documentation/tutorials-search-engineering/using-multivector-representations/), and the [Query API](/documentation/search/hybrid-queries/).

## Setup

You'll run Qdrant locally and generate embeddings on your machine with [FastEmbed](/documentation/fastembed/), which is included in the `fastembed` extra of `qdrant-client`. `huggingface-hub` and `polars` download and process the dataset.

```bash
pip install "qdrant-client[fastembed]" huggingface-hub polars
```

Start Qdrant locally with [Docker](https://docs.docker.com/get-started/get-docker/):

{{< code-snippet path="/documentation/headless/snippets/run-qdrant-docker/" >}}

For other ways to run Qdrant, refer to the [Local Quickstart](/documentation/quickstart/).

The notebook for this tutorial connects to Qdrant Cloud, so it needs a cluster URL and an API key.

## Dataset

You'll work with the `Pet_Supplies` category of the [`McAuley-Lab/Amazon-Reviews-2023`](https://huggingface.co/datasets/McAuley-Lab/Amazon-Reviews-2023) dataset, loaded with Polars:

```python
import os

from huggingface_hub import snapshot_download
import polars as pl

path = snapshot_download(
    "McAuley-Lab/Amazon-Reviews-2023",
    repo_type="dataset",
    allow_patterns=["raw/meta_categories/meta_Pet_Supplies.jsonl"],
)

jsonl_path = os.path.join(path, "raw/meta_categories/meta_Pet_Supplies.jsonl")
df = pl.read_ndjson(jsonl_path, ignore_errors=True, n_rows=200_000)
```

Keep only the columns this tutorial embeds, and drop rows missing an image or a description:

```python
df = df.select(["title", "description", "images", "price", "details"])
df = df.drop_nans()
df = df.drop_nulls()
df = df.filter((pl.col("images").list.len() > 0) & (pl.col("description").list.len() > 0))
print(f"Dataset size: {df.height}")
```

This leaves 49,310 products, each with:

- `title`: the product name, embedded with [BM25](/documentation/inference/inference-bm25/) as a sparse vector.
- `description`: the product description, embedded with [ColBERT](/articles/late-interaction-models/), a late interaction model that produces one vector per token instead of one vector per document.
- `images`, `details`, and `price`, kept as payload metadata.

## Create a Collection

Instantiate the client:

```python
from qdrant_client import AsyncQdrantClient

client = AsyncQdrantClient(url="http://localhost:6333")
```

Now create the collection. `description` sets `datatype=models.Datatype.TURBO4` alongside `multivector_config` with `MAX_SIM` as the comparator, which tells Qdrant to score each document by its best-matching token pair, the way ColBERT's late interaction retrieval works. `description` is only ever used for rescoring a small prefetch result, never for full-collection search, so its `hnsw_config` sets `m=0` to skip building an HNSW index for it, which would otherwise be expensive to build over per-token multivectors for no benefit:

```python
from qdrant_client import models

await client.create_collection(
    collection_name="pet_supplies",
    vectors_config={
        "description": models.VectorParams(
            size=96,
            distance=models.Distance.COSINE,
            multivector_config=models.MultiVectorConfig(
                comparator=models.MultiVectorComparator.MAX_SIM
            ),
            datatype=models.Datatype.TURBO4,
            hnsw_config=models.HnswConfigDiff(m=0),
        ),
    },
    sparse_vectors_config={
        "title": models.SparseVectorParams(modifier=models.Modifier.IDF)
    },
)
```

`turbo4` applies to the per-token `description` multivector the same way it would to a single dense vector. The datatype choice is independent of whether a field holds one vector per point or hundreds.

## Upload Data

With the collection created, upload the data. The client downloads each model on first use and embeds the text with FastEmbed. Embedding all 49,310 products with ColBERT on a CPU takes a while. For a faster first run, keep fewer products, for example with `df = df.head(2_000)`. The query then searches only that sample, so its result can differ from the one shown.

```python
import uuid
from typing import Any


def get_image(img_dict: dict[str, Any]) -> str:
    try:
        return img_dict["large"]
    except KeyError:
        return img_dict[next(iter(img_dict))]


def make_point(row: dict[str, Any]) -> models.PointStruct:
    image_url = get_image(row["images"][0])
    description = "\n".join(row["description"])
    return models.PointStruct(
        id=str(uuid.uuid4()),
        vector={
            "description": models.Document(
                text=description,
                model="answerdotai/answerai-colbert-small-v1",
            ),
            "title": models.Document(
                text=row["title"],
                model="qdrant/bm25",
            ),
        },
        payload={
            "price": row["price"],
            "details": row["details"],
            "title": row["title"],
            "image": image_url,
            "description": description,
        },
    )


client.upload_points(
    collection_name="pet_supplies",
    points=(make_point(row) for row in df.iter_rows(named=True)),
    batch_size=25,
)
```

The small `batch_size` keeps each request under Qdrant's default 32 MB limit, because ColBERT produces a vector for every token.

`get_image` prefers the `large` image variant and falls back to whichever variant is present, since not every product lists the same set of sizes.

## Query

[Prefetch](/documentation/search/hybrid-queries/) candidates using the BM25 `title` vector, then rescore them with the ColBERT `description` vector through late interaction. Give the prefetch a `limit` well above the final `limit`, so the rescore has a real candidate pool to work with instead of just reordering one or two results:

```python
query = "Orijen dry cat food"
title_query = models.Document(text=query, model="qdrant/bm25")
colbert_query = models.Document(text=query, model="answerdotai/answerai-colbert-small-v1")

response = await client.query_points(
    collection_name="pet_supplies",
    prefetch=models.Prefetch(
        query=title_query,
        using="title",
        limit=50,
    ),
    query=colbert_query,
    limit=1,
    with_payload=True,
    using="description",
)

result = response.points[0]
print(result.payload["title"])
```

```text
ORIJEN® Dry Adult Cat Food, Grain Free, Premium, High Protein, Fresh & Raw Animal Ingredients, Guardian 8, 10lb
```

The title prefetch retrieves candidates whose BM25 title score matches the query, and the ColBERT rescore reorders those candidates by token-level match against the description.

## Wrapping Up

`turbo4` is a general-purpose datatype, not a special case for single dense vectors: this collection stores it on a per-token ColBERT multivector, side by side with a BM25 sparse vector, and queries both through one Query API call. Set `datatype=models.Datatype.TURBO4` on any `VectorParams`, dense or multivector, where you want the 4-bit on-disk footprint.

Related reading:

- [qdrant-labs/hybrid-comparisons](https://github.com/qdrant-labs/hybrid-comparisons) for the benchmark behind the quality and latency numbers above, including where other quantization schemes land.
- [Multivectors and Late Interaction](/documentation/tutorials-search-engineering/using-multivector-representations/) for why late interaction rescoring works and when to skip HNSW indexing on the multivector.
- [Hybrid Queries reference](/documentation/search/hybrid-queries/) for the full Query API surface, including prefetch and fusion.
- [Qdrant 1.19 release notes](/blog/qdrant-1.19.x/) for the rest of what shipped alongside `turbo4`.
