use qdrant_client::serverless::{QdrantServerless, QueryPointsBuilder};

pub async fn main() -> anyhow::Result<()> {
    let client = QdrantServerless::from_url("https://serverless.<region>.cloud.qdrant.io").api_key("<your-api-key>").build()?; // @hide

    client
        .query(
            QueryPointsBuilder::new("{collection_name}")
                .query(vec![(1, 0.2), (3, 0.1), (5, 0.9), (7, 0.7)])
                .limit(10)
                .using("text"),
        )
        .await?;

    Ok(())
}
