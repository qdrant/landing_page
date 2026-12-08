use qdrant_client::Payload;
use qdrant_client::serverless::{Document, PointStruct, QdrantServerless, UpsertPointsBuilder};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("openai-api-key", "<YOUR_OPENAI_API_KEY>")
        .build()?;

    let mut options = HashMap::new();
    options.insert("dimensions".to_string(), 512.into());

    client
        .upsert_points(UpsertPointsBuilder::new("{collection_name}",
            vec![
                PointStruct::new(1,
                    Document {
                      text: "Recipe for baking chocolate chip cookies".into(),
                      model: "openai/text-embedding-3-large".into(),
                      options,
                      },
                    Payload::default())
                ]).wait(true))
            .await?;

    Ok(())
}
