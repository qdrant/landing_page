use qdrant_client::serverless::{Document, QdrantServerless, Query, QueryPointsBuilder, Value};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("jina-api-key", "<YOUR_JINAAI_API_KEY>")
        .build()?;

    let mut options = HashMap::<String, Value>::new();
    options.insert("dimensions".to_string(), 512.into());

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(Query::new_nearest(Document {
                    text: "Mission to Mars".into(),
                    model: "jinaai/jina-clip-v2".into(),
                    options,
                }))
                .build(),
        )
        .await?;

    Ok(())
}
