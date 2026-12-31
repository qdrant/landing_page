```rust
use std::collections::HashMap;

use qdrant_client::serverless::{
    DocumentBuilder, QdrantServerless, Query, QueryPointsBuilder, Value,
};

let mut options = HashMap::new();
options.insert("language".to_string(), Value::from("spanish"));

client
    .query(
        QueryPointsBuilder::new("books")
            .query(Query::new_nearest(
                DocumentBuilder::new("tiempo", "qdrant/bm25")
                    .options(options)
                    .build(),
            ))
            .using("title-bm25")
            .limit(10)
            .with_payload(true)
            .build(),
    )
    .await?;
```
