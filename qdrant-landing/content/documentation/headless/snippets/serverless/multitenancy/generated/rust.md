```rust
use qdrant_client::serverless::{
    CollectionConfig, DenseVectorConfig, Distance, Document, QdrantServerless, Query,
    QueryPointsBuilder,
};

let tenant_id = "acme";

client
    .create_collection(
        format!("tenant-{tenant_id}"),
        CollectionConfig::new().dense_vector(DenseVectorConfig::new(384, Distance::Cosine)),
    )
    .await?;

let results = client
    .query(
        QueryPointsBuilder::new(format!("tenant-{tenant_id}"))
            .query(Query::new_nearest(Document::new(
                "quarterly report",
                "sentence-transformers/all-minilm-l6-v2",
            )))
            .limit(10)
            .with_payload(true),
    )
    .await?;
```
