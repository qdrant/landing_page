use qdrant_client::serverless::{QdrantServerless, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(vec![0.2, 0.1, 0.9, 0.7])
                .with_payload(true)
                .with_vectors(true)
                .limit(10)
                .offset(100),
        )
        .await?;

    Ok(())
}
