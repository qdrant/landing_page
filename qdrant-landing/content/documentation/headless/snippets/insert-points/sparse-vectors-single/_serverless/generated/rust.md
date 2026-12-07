```rust
use qdrant_client::serverless::{
    NamedVectors, PointStruct, QdrantServerless, UpsertPointsBuilder, Vector,
};

use qdrant_client::Payload;

let points = vec![PointStruct::new(
    1,
    NamedVectors::default().add_vector(
        "text",
        Vector::new_sparse(vec![1, 3, 5, 7], vec![0.1, 0.2, 0.3, 0.4]),
    ),
    Payload::new(),
)];

client
    .upsert_points(UpsertPointsBuilder::new("{collection_name}", points))
    .await?;
```
