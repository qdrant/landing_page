---
title: Automatio
short_description: "Search the web, read pages as markdown and search them in Qdrant."
description: "Use the Automatio API to find and read web pages, embed them with FastEmbed and store them in a Qdrant collection."
---

# Automatio

[Automatio](https://automatio.ai) is a hosted API for agents and programs that need web content. It searches the web and returns a page's main content as markdown, which you can embed and store in Qdrant.

## Prerequisites

- An [Automatio API key](https://automatio.ai/integrations?tab=api-keys), set as `AUTOMATIO_API_KEY`. Calls spend credits of the key's owner.
- Python 3.10 or later.

## Installation

```bash
pip install automatio "qdrant-client[fastembed]"
```

## Load web pages into Qdrant

The script searches the web, reads the first three results, splits each page into chunks, embeds them locally with FastEmbed and queries the collection.

```python
from automatio import Automatio
from qdrant_client import QdrantClient, models

QUERY = "How does HNSW indexing work?"
MODEL = "BAAI/bge-small-en-v1.5"  # runs locally through FastEmbed


def chunks(text, size=1000):
    """Join paragraphs into pieces of about `size` characters."""
    piece = ""
    for paragraph in text.split("\n\n"):
        if piece and len(piece) + len(paragraph) > size:
            yield piece.strip()
            piece = ""
        piece += paragraph[:size] + "\n\n"
    if piece.strip():
        yield piece.strip()


automatio = Automatio()  # reads AUTOMATIO_API_KEY
documents = []
for found in automatio.search(QUERY)[:3]:
    page = automatio.read_page(found.url)
    documents += [{"url": found.url, "title": found.title, "text": text} for text in chunks(page.content)]

client = QdrantClient(":memory:")  # or url=..., api_key=... for a cluster
client.create_collection(
    "web",
    vectors_config=models.VectorParams(size=384, distance=models.Distance.COSINE),
)
client.upload_collection(
    "web",
    vectors=[models.Document(text=doc["text"], model=MODEL) for doc in documents],
    payload=documents,
)

print(f"Stored {len(documents)} chunks")
for hit in client.query_points("web", query=models.Document(text=QUERY, model=MODEL), limit=3).points:
    print(f"{hit.score:.2f} {hit.payload['url']}")
    print("    " + " ".join(hit.payload["text"].split())[:160])
```

The same script is kept and tested in [automatio-vector-examples](https://github.com/automatio-co/automatio-vector-examples/tree/main/qdrant).

## Further reading

- [Automatio API documentation](https://automatio.ai/api-docs)
- [Automatio Python client](https://github.com/automatio-co/automatio-python)
