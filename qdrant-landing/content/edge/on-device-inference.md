---
section: feature-tabs
weight: 60
header:
  title: Embed, Search, and Filter in Your Process on the Device
  description: Run dense, sparse, and multivector search, hybrid queries, and payload filtering in your process on the device, with the same query primitives as Qdrant server.
items:
- title: Embed With FastEmbed
  text: Generate vector embeddings directly on the device with FastEmbed, so embedding and search run in the same process.
  link:
    label: Read About On-Device Embeddings
    href: "/documentation/edge/edge-fastembed-embeddings/"
  visual:
    name: code-panel
    title: python
    language: python
    code: |-
      from fastembed import ImageEmbedding, TextEmbedding

      TEXT_MODEL_NAME = "Qdrant/clip-ViT-B-32-text"
      VISION_MODEL_NAME = "Qdrant/clip-ViT-B-32-vision"
      MODELS_DIR = "./qdrant-edge-directory/models"

      ImageEmbedding(
          model_name=VISION_MODEL_NAME,
          cache_dir=MODELS_DIR,
      )

      TextEmbedding(
          model_name=TEXT_MODEL_NAME,
          cache_dir=MODELS_DIR,
      )
- title: Run Hybrid Search
  text: Prefetch dense and BM25 full-text results inside the same shard and fuse them with Reciprocal Rank Fusion, in-process and offline.
  link:
    label: On-Device BM25
    href: "/documentation/edge/edge-bm25/"
  visual:
    name: code-panel
    title: python
    language: python
    code: |-
      from qdrant_edge import (
          Language,
          SnowballLanguage,
          SnowballParams,
          TextIndexParams,
          UpdateOperation,
      )

      shard.update(UpdateOperation.create_field_index(
          "title",
          TextIndexParams(
              scoring=True,
              stemmer=SnowballParams(
                  language=SnowballLanguage.English,
              ),
              stopwords=Language.English,
          ),
      ))
- title: Filter and Facet on Payload
  text: Store payload next to your vectors, filter on it at query time, and keep live facet counts per class.
  link:
    label: See It Running
    href: "/documentation/edge/edge-quickstart/"
  visual:
    name: diagram
    diagram: edge-facet
    aspect: 552 / 400
---
