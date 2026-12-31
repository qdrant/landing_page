```rust
use qdrant_client::serverless::{QdrantServerless, QueryPointsBuilder};

client
    .query(
        QueryPointsBuilder::new("{collection_name}")
            .query(vec![(1, 0.1), (3, 0.2), (5, 0.3), (7, 0.4)])
            .using("text"),
    )
    .await?;
```
