```rust
use qdrant_client::qdrant::{QueryPointsBuilder, SearchParamsBuilder};
use qdrant_client::Qdrant;

client
    .query(
        QueryPointsBuilder::new("{collection_name}")
            .query(vec![(1, 0.1), (3, 0.2), (5, 0.3), (7, 0.4)])
            .using("sparse")
            .params(SearchParamsBuilder::default().max_sparse_dims(128)),
    )
    .await?;
```
