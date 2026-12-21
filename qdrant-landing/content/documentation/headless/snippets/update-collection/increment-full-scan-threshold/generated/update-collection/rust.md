```rust
client
    .update_collection(
        UpdateCollectionBuilder::new("{collection_name}").hnsw_config(
            HnswConfigDiffBuilder::default().full_scan_threshold(base_threshold + 1),
        ),
    )
    .await?;
```
