```rust
use qdrant_client::serverless::{Document, QdrantServerless, Query, QueryPointsBuilder};

client
    .query(
        QueryPointsBuilder::new("books")
            .query(Query::new_nearest(Document::new(
                "time travel",
                "prithivida/splade_pp_en_v1",
            )))
            .using("title-splade")
            .limit(10)
            .with_payload(true)
            .build(),
    )
    .await?;
```
