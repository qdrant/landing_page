```rust
use anyhow::Context;
use qdrant_client::qdrant::{HnswConfigDiffBuilder, IndexingEffort, UpdateCollectionBuilder};

let hnsw_config = client
    .collection_info("{collection_name}")
    .await?
    .result
    .and_then(|info| info.config)
    .and_then(|config| config.hnsw_config)
    .context("collection info has no HNSW config")?;

// If ef_construct isn't set, it's derived from indexing_effort, which defaults to medium
let effort = hnsw_config
    .indexing_effort
    .and_then(|effort| IndexingEffort::try_from(effort).ok())
    .unwrap_or(IndexingEffort::Medium);
let base_ef = hnsw_config.ef_construct.unwrap_or(match effort {
    IndexingEffort::Low => 64,
    IndexingEffort::High => 200,
    IndexingEffort::XHigh => 400,
    _ => 100,
});

client
    .update_collection(
        UpdateCollectionBuilder::new("{collection_name}")
            .hnsw_config(HnswConfigDiffBuilder::default().ef_construct(base_ef + 1)),
    )
    .await?;
```
