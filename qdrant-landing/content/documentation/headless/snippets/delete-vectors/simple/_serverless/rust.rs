use qdrant_client::serverless::{DeletePointVectorsBuilder, PointsIdsList, QdrantServerless};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .delete_vectors(
            DeletePointVectorsBuilder::new("{collection_name}")
                .points_selector(PointsIdsList {
                    ids: vec![0.into(), 3.into(), 100.into()],
                })
                .vectors(vec!["text".into(), "image".into()])
                .wait(true),
        )
        .await?;

    Ok(())
}
