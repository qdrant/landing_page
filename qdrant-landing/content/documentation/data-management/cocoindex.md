---
title: CocoIndex Integration with Qdrant
nav_title: CocoIndex
short_description: "Keep a Qdrant collection in sync with your source data using an incremental CocoIndex pipeline."
description: "Use CocoIndex v1 to chunk, embed, and write points to a Qdrant collection. CocoIndex creates the collection and upserts or deletes points as your data and code change."
---

# CocoIndex Integration with Qdrant {#cocoindex}

[CocoIndex](https://cocoindex.io) is an open-source framework for incremental data transformation for AI. You declare in Python how source data maps to targets, and its Rust engine keeps the targets in sync, reprocessing only what changed.

CocoIndex has a built-in Qdrant target. Your code declares a collection and the points it should hold. CocoIndex creates the collection, upserts the points, and deletes points whose source data is gone. The target supports a single unnamed vector, named dense vectors, sparse vectors, and multivectors, with schemaless JSON payloads.

## Installation

Install CocoIndex with its Qdrant extra. This guide also uses a local Sentence Transformers embedding model:

```bash
pip install -U "cocoindex[qdrant,sentence_transformers]"
```

Start Qdrant:

```bash
docker run -p 6333:6333 -p 6334:6334 qdrant/qdrant
```

CocoIndex keeps its own state, a record of what each run wrote plus cached function results, in a local [LMDB](http://www.lmdb.tech/doc/) database, so it doesn't need Postgres or any other database. Set the database path with the `COCOINDEX_DB` environment variable. The `cocoindex` CLI loads variables from a `.env` file in the current directory or a parent directory. Put this line in it, creating the file if there is none:

```text
COCOINDEX_DB=./cocoindex.db
```

## Connect to Qdrant

`qdrant.create_client()` creates a `QdrantClient` that prefers gRPC. Provide the client to your pipeline in the app's lifespan function, under a context key:

```python
from collections.abc import AsyncIterator

from qdrant_client import QdrantClient

import cocoindex as coco
from cocoindex.connectors import qdrant

QDRANT_DB = coco.ContextKey[QdrantClient]("text_embedding_qdrant")


@coco.lifespan
async def coco_lifespan(builder: coco.EnvironmentBuilder) -> AsyncIterator[None]:
    builder.provide(QDRANT_DB, qdrant.create_client("http://localhost:6333"))
    yield
```

CocoIndex identifies the collections it manages by the context key's name, so keep the name stable across runs.

`create_client()` passes extra keyword arguments to `QdrantClient`. To connect to a Qdrant Cloud cluster, pass its URL and an API key:

```python
client = qdrant.create_client(
    "https://xyz-example.cloud-region.cloud-provider.cloud.qdrant.io:6333",
    api_key="<your-api-key-here>",
)
```

## Write chunks of Markdown files as points

This `main.py`, adapted from the [Qdrant text embedding example](https://github.com/cocoindex-io/cocoindex/tree/main/examples/text_embedding_qdrant), reads the Markdown files in `./markdown_files`, splits them into chunks, embeds each chunk, and writes one point per chunk:

```python
import pathlib
from collections.abc import AsyncIterator

from qdrant_client import QdrantClient

import cocoindex as coco
from cocoindex.connectors import localfs, qdrant
from cocoindex.ops.sentence_transformers import SentenceTransformerEmbedder
from cocoindex.ops.text import RecursiveSplitter
from cocoindex.resources.chunk import Chunk
from cocoindex.resources.file import FileLike, PatternFilePathMatcher
from cocoindex.resources.id import IdGenerator

QDRANT_URL = "http://localhost:6333"
QDRANT_COLLECTION = "TextEmbedding"

QDRANT_DB = coco.ContextKey[QdrantClient]("text_embedding_qdrant")
EMBEDDER = coco.ContextKey[SentenceTransformerEmbedder]("embedder", detect_change=True)

_splitter = RecursiveSplitter()


@coco.lifespan
async def coco_lifespan(builder: coco.EnvironmentBuilder) -> AsyncIterator[None]:
    builder.provide(QDRANT_DB, qdrant.create_client(QDRANT_URL))
    builder.provide(
        EMBEDDER, SentenceTransformerEmbedder("sentence-transformers/all-MiniLM-L6-v2")
    )
    yield


@coco.fn
async def process_chunk(
    chunk: Chunk,
    filename: pathlib.PurePath,
    id_gen: IdGenerator,
    target: qdrant.CollectionTarget,
) -> None:
    embedding = await coco.use_context(EMBEDDER).embed(chunk.text)
    target.declare_point(
        qdrant.PointStruct(
            id=await id_gen.next_id(chunk.text),
            vector=embedding.tolist(),
            payload={
                "filename": str(filename),
                "chunk_start": chunk.start.char_offset,
                "chunk_end": chunk.end.char_offset,
                "text": chunk.text,
            },
        )
    )


@coco.fn(memo=True)
async def process_file(file: FileLike, target: qdrant.CollectionTarget) -> None:
    text = await file.read_text()
    chunks = _splitter.split(
        text, chunk_size=2000, chunk_overlap=500, language="markdown"
    )
    id_gen = IdGenerator()
    await coco.map(process_chunk, chunks, file.file_path.path, id_gen, target)


@coco.fn
async def app_main(sourcedir: pathlib.Path) -> None:
    target = await qdrant.mount_collection_target(
        QDRANT_DB,
        collection_name=QDRANT_COLLECTION,
        schema=await qdrant.CollectionSchema.create(
            vectors=qdrant.QdrantVectorDef(schema=EMBEDDER, distance="cosine")
        ),
    )
    files = localfs.walk_dir(
        sourcedir,
        recursive=True,
        path_matcher=PatternFilePathMatcher(included_patterns=["**/*.md"]),
        live=True,
    )
    await coco.mount_each(process_file, files.items(), target)


app = coco.App(
    coco.AppConfig(name="TextEmbeddingQdrant"),
    app_main,
    sourcedir=pathlib.Path("./markdown_files"),
)
```

- `mount_collection_target()` declares the collection. `QdrantVectorDef(schema=EMBEDDER)` takes the vector size from the embedding model, so you don't hardcode it.
- `declare_point()` declares a point. `qdrant.PointStruct` is an alias of `qdrant_client.http.models.PointStruct`. Qdrant accepts unsigned integers and UUIDs as point IDs; `IdGenerator` gives each chunk an integer ID that stays the same from run to run.
- `@coco.fn(memo=True)` skips a file when neither its content nor the function's code has changed.

Run the pipeline once:

```bash
cocoindex update main.py
```

Every later run processes only the changes: new and edited files are re-embedded, and the points of deleted files are removed. To keep watching the folder and apply changes as they happen, run it in live mode:

```bash
cocoindex update -L main.py
```

## Search the collection

Embed the query with the same model, then query the collection with the Qdrant client:

```python
from qdrant_client import QdrantClient
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
client = QdrantClient(url="http://localhost:6333")

results = client.query_points(
    collection_name="TextEmbedding",
    query=model.encode("What is self-attention?").tolist(),
    limit=3,
    with_payload=True,
)
for point in results.points:
    print(f"{point.score:.3f}", point.payload["filename"])
```

## Named, sparse, and multivectors

`CollectionSchema.create()` takes a single `QdrantVectorDef` for an unnamed vector, or a dict of named vectors. For hybrid search, put a dense vector and a sparse vector in one collection:

```python
import numpy as np
from qdrant_client.http import models as qdrant_models
from cocoindex.resources.schema import VectorSchema

schema = await qdrant.CollectionSchema.create(
    vectors={
        "dense": qdrant.QdrantVectorDef(
            schema=VectorSchema(dtype=np.dtype(np.float32), size=384),
            distance="cosine",
        ),
        "sparse": qdrant.QdrantSparseVectorDef(modifier="idf"),
    },
)
target = await qdrant.mount_collection_target(QDRANT_DB, "hybrid_docs", schema)

target.declare_point(
    qdrant.PointStruct(
        id=123,
        vector={
            "dense": dense_embedding.tolist(),
            "sparse": qdrant_models.SparseVector(
                indices=sparse_indices,
                values=sparse_values,
            ),
        },
        payload={"text": text},
    )
)
```

- `distance` is `"cosine"` (the default), `"dot"`, or `"euclid"`.
- For multivectors, pass a `MultiVectorSchema` as the `schema` of a `QdrantVectorDef`. The multivector comparator is `max_sim`.
- By default, CocoIndex creates and manages the collection. To write points to a collection that you create yourself, pass `managed_by="user"` to `mount_collection_target()`.

## Further Reading

- [CocoIndex Qdrant connector reference](https://cocoindex.io/docs/connectors/qdrant/)
- [Walkthrough of the Qdrant text embedding example](https://cocoindex.io/docs/examples/text-embedding-qdrant/)
- [CocoIndex documentation](https://cocoindex.io/docs/)
- [CocoIndex on GitHub](https://github.com/cocoindex-io/cocoindex)
