```rust
use qdrant_client::serverless::{QdrantServerless, Query, QueryPointsBuilder, RrfBuilder};

client.query(
    QueryPointsBuilder::new("{collection_name}")
        // .add_prefetch(...)  <┐
        // .add_prefetch(...)  <┴─ 2+ prefetches here
        .query(Query::new_rrf(RrfBuilder::with_k(60)))
).await?;
```
