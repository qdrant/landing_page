```rust
use qdrant_client::qdrant::{HnswConfigDiff, IndexingAlgorithm, UpdateCollectionBuilder};

client
    .update_collection(
        UpdateCollectionBuilder::new("{collection_name}").hnsw_config(HnswConfigDiff {
            indexing_algorithm: Some(IndexingAlgorithm::Hnsw.into()),
            ..Default::default()
        }),
    )
    .await?;
```
