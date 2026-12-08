use qdrant_client::serverless::{Document, QdrantServerless, Query, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(Query::new_nearest(Document {
                    text: "My Query Text".into(),
                    model: "<the-model-to-use>".into(),
                    ..Default::default()
                }))
                .build(),
        )
        .await?;

    Ok(())
}
