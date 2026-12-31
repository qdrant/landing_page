```rust
use qdrant_client::serverless::{CollectionConfig, DenseVectorConfig, Distance, QdrantServerless};

client
    .create_collection(
        "books",
        CollectionConfig::new().named_dense_vector(
            "description-dense",
            DenseVectorConfig::new(384, Distance::Cosine),
        ),
    )
    .await?;
```
