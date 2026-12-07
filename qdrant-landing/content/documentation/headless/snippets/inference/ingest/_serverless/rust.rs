use qdrant_client::Payload;
use qdrant_client::serverless::{
    DocumentBuilder, PointStruct, QdrantServerless, UpsertPointsBuilder,
};
use std::collections::HashMap;

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .upsert_points(UpsertPointsBuilder::new(
            "{collection_name}",
            vec![PointStruct::new(
                1,
                HashMap::from([(
                    "my-bm25-vector".to_string(),
                    DocumentBuilder::new("Recipe for baking chocolate chip cookies", "qdrant/bm25")
                        .build(),
                )]),
                Payload::default(),
            )],
        ))
        .await?;

    Ok(())
}
