```rust
let base_threshold = client
    .collection_info("{collection_name}")
    .await?
    .result
    .and_then(|info| info.config)
    .and_then(|config| config.hnsw_config)
    .and_then(|hnsw| hnsw.full_scan_threshold)
    .context("collection info has no full_scan_threshold")?;
```
