---
title: Zespan
short_description: "Trace Qdrant upserts and queries from Python with Zespan, to see what an agent retrieved when its answer went wrong."
description: "Record Qdrant query_points and upsert calls as retrieval and embedding spans with the Zespan Python SDK, next to the model and tool calls of your agent."
weight: 6
---

# Zespan

[Zespan](https://zespan.com) is a reliability platform for AI agents. It records each step of an agent run, such as model calls, tool calls and Qdrant queries, in one trace. For each Qdrant query, the trace shows which points were retrieved, with their scores, next to the model's answer.

The Zespan SDK patches the Qdrant client, so the retrieval step of a run is in the trace next to the model calls, without changes to your Qdrant calls. In Python, `query_points()` is recorded as a `retriever` span and `upsert()` as an `embedding` span. A TypeScript SDK is also available, see the [Zespan Qdrant guide](https://docs.zespan.com/sdk/integrations/qdrant).

## Usage

1. Install the packages:

```console
pip install zespan qdrant-client
```

2. Create a project at [app.zespan.com](https://app.zespan.com) and export its API key:

```console
export ZESPAN_API_KEY="zsp_..."
```

3. Initialize Zespan and use Qdrant as usual. This example runs Qdrant in memory:

```python
import os

import zespan
from zespan import with_zespan_context

zespan.init(api_key=os.environ["ZESPAN_API_KEY"])

from qdrant_client import QdrantClient, models

client = QdrantClient(":memory:")
client.create_collection(
    "docs", vectors_config=models.VectorParams(size=4, distance=models.Distance.COSINE)
)

with with_zespan_context():
    client.upsert(
        collection_name="docs",
        points=[
            models.PointStruct(
                id=1,
                vector=[0.1, 0.2, 0.3, 0.4],
                payload={"text": "chunk text", "source": "handbook.pdf"},
            )
        ],
    )
    results = client.query_points(collection_name="docs", query=[0.1, 0.2, 0.3, 0.4], limit=5)

print(results.points)
```

`zespan.init()` patches Qdrant automatically. `with_zespan_context()` puts both calls in one trace; wrap your model call in the same block so retrieval and answer are read together.

The text of retrieved points is recorded in the trace, after redaction. Pass `store_prompts=False` to `zespan.init()` to keep point ids and scores without the text.

## Further Reading

- [Zespan Qdrant guide](https://docs.zespan.com/sdk/integrations/qdrant)
- [Issues in Zespan](https://docs.zespan.com/dashboard/issues)
