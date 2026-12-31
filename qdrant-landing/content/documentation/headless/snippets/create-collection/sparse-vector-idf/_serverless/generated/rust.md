```rust
use qdrant_client::serverless::{CollectionConfig, QdrantServerless, SparseVectorConfig};

client
    .create_collection(
        "{collection_name}",
        CollectionConfig::new()
            .named_sparse_vector("text", SparseVectorConfig::new().use_idf(true)),
    )
    .await?;
```
