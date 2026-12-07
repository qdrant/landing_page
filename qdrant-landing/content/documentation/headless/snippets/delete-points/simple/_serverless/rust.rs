use qdrant_client::serverless::{DeletePointsBuilder, PointsIdsList, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .delete_points(
            DeletePointsBuilder::new("{collection_name}")
                .points(PointsIdsList {
                    ids: vec![0.into(), 3.into(), 100.into()],
                })
                .wait(true),
        )
        .await?;

    Ok(())
}
