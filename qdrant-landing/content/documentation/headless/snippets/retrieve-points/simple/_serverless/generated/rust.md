```rust
use qdrant_client::serverless::{GetPointsBuilder, QdrantServerless};

client
    .get_points(GetPointsBuilder::new(
        "{collection_name}",
        vec![0.into(), 30.into(), 100.into()],
    ))
    .await?;
```
