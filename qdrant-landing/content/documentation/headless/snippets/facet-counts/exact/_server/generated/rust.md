```rust
use qdrant_client::qdrant::FacetCountsBuilder;
use qdrant_client::Qdrant;

client
    .facet(FacetCountsBuilder::new("{collection_name}", "size").exact(true))
    .await?;
```
