use std::collections::HashMap;

use qdrant_client::serverless::{
    DocumentBuilder, PointStruct, QdrantServerless, UpsertPointsBuilder, Value,
};
use qdrant_client::Payload;
use serde_json::json;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    let mut options = HashMap::new();
    options.insert("avg_len".to_string(), Value::from(5.0));

    let point = PointStruct::new(
        1,
        HashMap::from([(
            "title-bm25".to_string(),
            DocumentBuilder::new("The Time Machine", "qdrant/bm25")
                        .options(options)
                        .build(),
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
