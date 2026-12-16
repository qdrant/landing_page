```rust
use qdrant_client::serverless::{FacetCountsBuilder, QdrantServerless};

client
    .facet(FacetCountsBuilder::new("{collection_name}", "size").exact(true))
    .await?;
```
