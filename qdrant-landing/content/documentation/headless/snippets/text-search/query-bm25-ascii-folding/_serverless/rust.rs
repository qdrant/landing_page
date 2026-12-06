use std::collections::HashMap;

use qdrant_client::serverless::{
    DocumentBuilder, QdrantServerless, Query, QueryPointsBuilder, Value,
};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let mut options = HashMap::new();
    options.insert("ascii_folding".to_string(), Value::from(true));

    client
        .query(
            QueryPointsBuilder::new("books")
                .query(Query::new_nearest(
                    DocumentBuilder::new("Mieville", "qdrant/bm25")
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
