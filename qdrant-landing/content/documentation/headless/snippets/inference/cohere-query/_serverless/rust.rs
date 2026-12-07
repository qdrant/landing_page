use qdrant_client::serverless::{Document, QdrantServerless, Query, QueryPointsBuilder, Value};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("cohere-api-key", "<YOUR_COHERE_API_KEY>")
        .build()?;

    let mut options = HashMap::<String, Value>::new();
    options.insert("output_dimension".to_string(), 512.into());

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(Query::new_nearest(Document {
                    text: "a green square".into(),
                    model: "cohere/embed-v4.0".into(),
                    options,
                }))
                .build(),
        )
        .await?;

    Ok(())
}
