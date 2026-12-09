```rust
use qdrant_client::qdrant::{HnswConfigDiff, IndexingEffort, UpdateCollectionBuilder};

client
    .update_collection(
        UpdateCollectionBuilder::new("{collection_name}").hnsw_config(HnswConfigDiff {
            indexing_effort: Some(IndexingEffort::High.into()),
            ..Default::default()
        }),
    )
    .await?;
```
