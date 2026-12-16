```rust
use qdrant_client::qdrant::{Condition, FacetCountsBuilder, Filter};
use qdrant_client::Qdrant;

client
    .facet(
        FacetCountsBuilder::new("{collection_name}", "size").filter(Filter::must([
            Condition::matches("color", "red".to_string()),
        ])),
    )
    .await?;
```
