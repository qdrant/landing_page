Text in a post: **bold**, `inline code`, and [a link](/documentation/). Paragraphs sit 20px apart.

## A second-level heading

### A third-level heading

- A list item with a marker in indigo
- Another item, with `code`
  - A nested item

1. An ordered item
2. Another one

```python
from qdrant_client import QdrantClient

client = QdrantClient(url="http://localhost:6333")
hits = client.query_points(collection_name="docs", query=[0.2, 0.1, 0.9], limit=3).points
```

```rust {title="main.rs"}
let client = Qdrant::from_url("http://localhost:6334").build()?;
let found = client.query(QueryPointsBuilder::new("docs").query(vec![0.2, 0.1, 0.9]).limit(3)).await?;
```

{{< quote text="Qdrant powers our demanding recommendation and RAG applications." name="Srubin Sethu Madhavan" role="Technical Lead II" company="HubSpot" >}}

| Setting | Value |
|---|---|
| Distance | Cosine |
| Vector size | 768 |

> A Markdown quote, as some posts use.
