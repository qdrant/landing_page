```rust
use qdrant_client::serverless::{CollectionConfig, DenseVectorConfig, Distance, QdrantServerless};

client
    .create_collection(
        "{collection_name}",
        CollectionConfig::new()
            .dense_vector(DenseVectorConfig::new(128, Distance::Cosine).multivector(true)),
    )
    .await?;
```
