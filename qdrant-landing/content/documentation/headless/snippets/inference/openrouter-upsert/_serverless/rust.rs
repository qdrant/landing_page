use qdrant_client::Payload;
use qdrant_client::serverless::{Document, PointStruct, QdrantServerless, UpsertPointsBuilder};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("openrouter-api-key", "<YOUR_OPENROUTER_API_KEY>")
        .build()?;

    client
        .upsert_points(UpsertPointsBuilder::new("{collection_name}",
            vec![
                PointStruct::new(1,
                    Document {
                      text: "Recipe for baking chocolate chip cookies".into(),
                      model: "openrouter/mistralai/mistral-embed-2312".into(),
                      options: HashMap::new(),
                      },
                    Payload::default())
                ]).wait(true))
            .await?;

    Ok(())
}
