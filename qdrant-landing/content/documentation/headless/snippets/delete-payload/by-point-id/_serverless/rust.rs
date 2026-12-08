use qdrant_client::serverless::{DeletePayloadPointsBuilder, PointsIdsList, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .delete_payload(
            DeletePayloadPointsBuilder::new(
                "{collection_name}",
                vec!["color".to_string(), "price".to_string()],
            )
            .points_selector(PointsIdsList {
                ids: vec![0.into(), 3.into(), 100.into()],
            })
            .wait(true),
        )
        .await?;

    Ok(())
}
