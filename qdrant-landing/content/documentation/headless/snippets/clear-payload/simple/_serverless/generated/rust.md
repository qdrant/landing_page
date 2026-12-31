```rust
use qdrant_client::serverless::{ClearPayloadPointsBuilder, PointsIdsList, QdrantServerless};

client
    .clear_payload(
        ClearPayloadPointsBuilder::new("{collection_name}")
            .points(PointsIdsList {
                ids: vec![0.into(), 3.into(), 100.into()],
            })
            .wait(true),
    )
    .await?;
```
