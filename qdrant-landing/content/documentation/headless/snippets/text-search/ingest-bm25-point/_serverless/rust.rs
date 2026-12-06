use std::collections::HashMap;

use qdrant_client::serverless::{Document, PointStruct, QdrantServerless, UpsertPointsBuilder};
use qdrant_client::Payload;
use serde_json::json;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let point = PointStruct::new(
        1,
        HashMap::from([(
            "title-bm25".to_string(),
            Document::new("The Time Machine", "qdrant/bm25"),
        )]),
        Payload::try_from(json!({
            "title": "The Time Machine",
            "author": "H.G. Wells",
            "isbn": "9780553213515",
        }))
        .unwrap(),
    );

    client
        .upsert_points(UpsertPointsBuilder::new("books", vec![point]).wait(true))
        .await?;

    Ok(())
}
