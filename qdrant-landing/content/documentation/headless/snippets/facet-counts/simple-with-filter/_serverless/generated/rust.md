```rust
use qdrant_client::serverless::{Condition, FacetCountsBuilder, Filter, QdrantServerless};

client
    .facet(
        FacetCountsBuilder::new("{collection_name}", "size").filter(Filter::must([
            Condition::matches("color", "red".to_string()),
        ])),
    )
    .await?;
```
