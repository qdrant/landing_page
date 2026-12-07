use qdrant_client::serverless::{GetPointsBuilder, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .get_points(GetPointsBuilder::new(
            "{collection_name}",
            vec![0.into(), 30.into(), 100.into()],
        ))
        .await?;

    Ok(())
}
