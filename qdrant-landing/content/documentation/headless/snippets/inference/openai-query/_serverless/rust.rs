use qdrant_client::serverless::{Document, QdrantServerless, Query, QueryPointsBuilder, Value};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("openai-api-key", "<YOUR_OPENAI_API_KEY>")
        .build()?;

    let mut options = HashMap::<String, Value>::new();
    options.insert("dimensions".to_string(), 512.into());

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(Query::new_nearest(Document {
                    text: "How to bake cookies?".into(),
                    model: "openai/text-embedding-3-large".into(),
                    options,
                }))
                .build(),
        )
        .await?;

    Ok(())
}
