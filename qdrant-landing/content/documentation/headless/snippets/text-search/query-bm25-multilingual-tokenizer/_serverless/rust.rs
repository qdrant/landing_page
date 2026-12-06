use std::collections::HashMap;

use qdrant_client::serverless::{
    DocumentBuilder, QdrantServerless, Query, QueryPointsBuilder, Value,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let mut options = HashMap::new();
    options.insert("tokenizer".to_string(), Value::from("multilingual"));

    client
        .query(
            QueryPointsBuilder::new("books")
                .query(Query::new_nearest(
                    DocumentBuilder::new("村上春樹", "qdrant/bm25")
                        .options(options)
                        .build(),
                ))
                .using("author-bm25")
                .limit(10)
                .with_payload(true)
                .build(),
        )
        .await?;

    Ok(())
}
