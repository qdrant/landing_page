use qdrant_client::Payload;
use qdrant_client::serverless::{Image, PointStruct, QdrantServerless, UpsertPointsBuilder};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io")
        .api_key("<your-api-key>")
        .header("jina-api-key", "<YOUR_JINAAI_API_KEY>")
        .build()?;

    let mut options = HashMap::new();
    options.insert("dimensions".to_string(), 512.into());

    client
        .upsert_points(UpsertPointsBuilder::new("{collection_name}",
            vec![
                PointStruct::new(1,
                    Image {
                      image: Some("https://qdrant.tech/example.png".into()),
                      model: "jinaai/jina-clip-v2".into(),
                      options,
                      },
                    Payload::default())
                ]).wait(true))
            .await?;

    Ok(())
}
