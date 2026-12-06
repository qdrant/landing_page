```rust
use qdrant_client::serverless::{
    CollectionConfig, DenseVectorConfig, Distance, QdrantServerless, TextIndex, Tokenizer,
};

client
    .create_collection(
        "books",
        CollectionConfig::new()
            .named_dense_vector(
                "description-dense",
                DenseVectorConfig::new(384, Distance::Cosine),
            )
            .payload_index(
                "title",
                TextIndex::new().tokenizer(Tokenizer::Word).bm25_scoring(),
            ),
    )
    .await?;
```
