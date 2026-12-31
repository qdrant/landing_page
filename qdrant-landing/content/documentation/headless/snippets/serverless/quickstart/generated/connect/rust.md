```rust
use std::collections::HashMap;

use qdrant_client::serverless::{
    CollectionConfig, DenseVectorConfig, Distance, Document, Fusion, Payload, PointStruct,
    PrefetchQueryBuilder, QdrantServerless, Query, QueryPointsBuilder, StopwordsSet, TextIndex,
    Tokenizer, UpsertPointsBuilder,
};
use serde_json::json;

let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
    .api_key("<your-api-key>")
    .build()?;
```
