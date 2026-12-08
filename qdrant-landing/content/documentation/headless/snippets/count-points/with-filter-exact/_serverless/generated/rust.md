```rust
use qdrant_client::serverless::{Condition, CountPointsBuilder, Filter, QdrantServerless};

client
    .count(
        CountPointsBuilder::new("{collection_name}")
            .filter(Filter::must([Condition::matches(
                "color",
                "red".to_string(),
            )]))
            .exact(true),
    )
    .await?;
```
