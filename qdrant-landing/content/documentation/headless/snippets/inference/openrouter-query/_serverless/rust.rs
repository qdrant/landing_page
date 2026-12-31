use qdrant_client::serverless::{Document, QdrantServerless, Query, QueryPointsBuilder};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("openrouter-api-key", "<YOUR_OPENROUTER_API_KEY>")
        .build()?;

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(Query::new_nearest(Document {
                    text: "How to bake cookies?".into(),
                    model: "openrouter/mistralai/mistral-embed-2312".into(),
                    options: HashMap::new(),
                }))
                .build(),
        )
        .await?;

    Ok(())
}
