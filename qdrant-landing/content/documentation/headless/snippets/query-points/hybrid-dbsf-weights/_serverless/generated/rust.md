```rust
use qdrant_client::serverless::{DbsfBuilder, QdrantServerless, Query, QueryPointsBuilder};

client
    .query(
        QueryPointsBuilder::new("{collection_name}")
            // .add_prefetch(...)  <┐
            // .add_prefetch(...)  <┴─ 2+ prefetches here
            .query(Query::new_dbsf(DbsfBuilder::with_weights(vec![0.7, 0.3])))
            .limit(10),
    )
    .await?;
```
