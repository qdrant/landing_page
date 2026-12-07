```rust
use qdrant_client::serverless::{ListCollectionsBuilder, QdrantServerless};

client.list_collections(ListCollectionsBuilder::new()).await?;
```
