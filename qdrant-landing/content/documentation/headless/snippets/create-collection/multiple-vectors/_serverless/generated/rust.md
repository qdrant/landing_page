```rust
use qdrant_client::serverless::{CollectionConfig, DenseVectorConfig, Distance, QdrantServerless};

client
    .create_collection(
        "{collection_name}",
        CollectionConfig::new()
            .named_dense_vector("image", DenseVectorConfig::new(4, Distance::Dot))
            .named_dense_vector("text", DenseVectorConfig::new(8, Distance::Cosine)),
    )
    .await?;
```
