```rust
use qdrant_client::qdrant::{CreateCollectionBuilder, StrictModeConfig};
use qdrant_client::Qdrant;

client
    .create_collection(
        CreateCollectionBuilder::new("{collection_name}").strict_mode_config(StrictModeConfig {
            enabled: Some(true),
            require_tenant_filter: Some(true),
            ..Default::default()
        }),
    )
    .await?;
```
