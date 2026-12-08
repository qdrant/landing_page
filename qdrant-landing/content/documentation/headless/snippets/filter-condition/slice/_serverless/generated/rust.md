```rust
use qdrant_client::serverless::{Condition, Filter, QdrantServerless, ScrollPointsBuilder};

client
    .scroll(
        ScrollPointsBuilder::new("{collection_name}")
            .filter(Filter::must([Condition::slice(8, 3)])),
    )
    .await?;
```
