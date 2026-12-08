```rust
use qdrant_client::serverless::{ContextInputBuilder, QdrantServerless, QueryPointsBuilder};

client
    .query(
        QueryPointsBuilder::new("{collection_name}")
            .query(
                ContextInputBuilder::default()
                    .add_pair(100, 718)
                    .add_pair(200, 300)
                    .build(),
            )
            .limit(10),
    )
    .await?;
```
