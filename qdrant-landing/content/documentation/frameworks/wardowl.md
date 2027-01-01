---
title: wardowl
short_description: "Permission-aware RAG on Qdrant: wardowl turns what a user may read into a filter, so each search returns only permitted points."
description: "Use wardowl with Qdrant to apply access lists, OpenFGA, SpiceDB, OPA, or Cerbos permissions inside a vector search, check every hit again, and fail closed."
---

# wardowl

[wardowl](https://github.com/muzakkirhussain011/wardowl) is an open-source Python library for permission-aware retrieval. It takes what a user may read, from access lists stored with your points or from a permission service such as OpenFGA, SpiceDB, OPA, or Cerbos, and applies it to the search.

Permissions that can be written as a filter become a Qdrant [filter](/documentation/search/filtering/), so a user who may read few points still gets a full result. wardowl then checks every hit again before returning it. If the permission service fails, the search fails; it never falls back to unfiltered results.

## Usage with Qdrant

We'll store four chunks that different teams may read, and search them as two users.

### Installation

```shell
pip install "wardowl[qdrant]" fastembed
```

Start Qdrant locally with `docker run -p 6333:6333 qdrant/qdrant`.

### Store chunks with their permissions

Each chunk carries the groups or users that may read it in its metadata. `"*"` stands for everyone.

```python
from fastembed import TextEmbedding
from qdrant_client import QdrantClient
from wardowl import Document
from wardowl.backends.qdrant import QdrantBackend, create_collection

model = TextEmbedding("BAAI/bge-small-en-v1.5")


def embed(text: str) -> list[float]:
    return next(model.embed([text])).tolist()


client = QdrantClient(url="http://localhost:6333")
# Also creates payload indexes on the permission fields
create_collection(client, "company-docs", dim=384)
backend = QdrantBackend(client, "company-docs", embed=embed)

backend.add(
    [
        Document("handbook", "Employees get 25 days of annual leave.", {"allowed_groups": ["*"]}),
        Document("salaries", "Salary bands for 2027, by level.", {"allowed_groups": ["hr"]}),
        Document("runbook", "How to roll back a failed deployment.", {"allowed_groups": ["engineering"]}),
        Document("offer", "Salary offer for a new engineer.", {"allowed_users": ["hana"]}),
    ]
)
```

### Search as a user

Take the user's ID and groups from your verified login, never from the request.

```python
from wardowl import MetadataACLAuthorizer, PermissionedRetriever, Subject

retriever = PermissionedRetriever(backend, MetadataACLAuthorizer())

hana = Subject("hana", groups=["hr"])
bob = Subject("bob", groups=["engineering"])

for user in (hana, bob):
    result = retriever.retrieve("What are the salary bands?", user, k=3)
    print(user.id, sorted(hit.id for hit in result.hits))
```

```text
hana ['handbook', 'offer', 'salaries']
bob ['handbook', 'runbook']
```

Bob asked the same question, and neither salary document reached him. Pass `result.hits` to your LLM, and it can't quote what the user may not read.

### Change who may read a chunk

`set_metadata` replaces a chunk's permissions without embedding it again. The next search uses them.

```python
backend.set_metadata({"runbook": {"allowed_groups": ["sre"]}})

result = retriever.retrieve("How do I roll back?", bob, k=3)
print([hit.id for hit in result.hits])
```

```text
['handbook']
```

## Use a permission service

To decide with OpenFGA, SpiceDB, OPA, Cerbos, Cedar, Casbin, or Ory Keto, replace `MetadataACLAuthorizer()` with the matching class from `wardowl.authorizers`. The rest of the code stays the same.

## Use a collection you already have

`QdrantBackend` reads the payload layout of LangChain's Qdrant integration by default, so it can search a collection built with LangChain, as long as the metadata holds the permission fields. For another layout, set `content_key`, `metadata_key`, and `vector_name`.

## Further reading

- [wardowl's Qdrant guide](https://muzakkirhussain011.github.io/wardowl/integrations/qdrant.html): tenants, payload indexes, async clients, and keyword search
- [Quickstart](https://muzakkirhussain011.github.io/wardowl/quickstart.html)
- [Source code](https://github.com/muzakkirhussain011/wardowl)
