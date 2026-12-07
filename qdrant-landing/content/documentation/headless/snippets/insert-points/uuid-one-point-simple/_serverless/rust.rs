use qdrant_client::serverless::{PointStruct, QdrantServerless, UpsertPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .upsert_points(
            UpsertPointsBuilder::new(
                "{collection_name}",
                vec![PointStruct::new(
                    "5c56c793-69f3-4fbf-87e6-c4bf54c28c26",
                    vec![0.9, 0.1, 0.1],
                    [("color", "Red".into())],
                )],
            )
            .wait(true),
        )
        .await?;

    Ok(())
}
