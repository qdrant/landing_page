```rust
use qdrant_client::serverless::{CollectionConfig, QdrantServerless, SparseVectorConfig};

client
    .create_collection(
        "books",
        CollectionConfig::new()
            .named_sparse_vector("title-bm25", SparseVectorConfig::new().use_idf(true)),
    )
    .await?;
```
