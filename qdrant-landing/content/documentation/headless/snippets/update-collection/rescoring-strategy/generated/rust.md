```rust
use qdrant_client::qdrant::{RescoringStrategy, UpdateCollectionBuilder};
use qdrant_client::Qdrant;

client
    .update_collection(
        UpdateCollectionBuilder::new("{collection_name}")
            .rescoring_strategy(RescoringStrategy::RescoringAuto.into()),
    )
    .await?;
```
