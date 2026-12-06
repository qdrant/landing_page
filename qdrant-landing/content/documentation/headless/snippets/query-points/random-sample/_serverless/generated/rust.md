```rust
use qdrant_client::serverless::{QdrantServerless, Query, QueryPointsBuilder, Sample};

let sampled = client
    .query(
        QueryPointsBuilder::new("{collection_name}")
            .query(Query::new_sample(Sample::Random))
    )
    .await?;
```
